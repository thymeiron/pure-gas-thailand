-- Production applied 2026-12-01. For fresh environments apply after 0003.
-- Never publish a directory listing as proof that ethanol-free Benzine 95 is sold.
alter table public.stations add column if not exists source_candidate_id uuid unique references public.station_candidates(id);
alter table public.station_candidates add column if not exists evidence_url text;
alter table public.station_candidates add column if not exists verified_at timestamptz;
alter table public.station_candidates add column if not exists published_station_id uuid references public.stations(id);

create policy "Admins may create reviewed stations" on public.stations
  for insert to authenticated
  with check (
    private.is_puregas_admin() and submitted_by = (select auth.uid())
    and status = 'approved' and reviewed_at is not null
  );

create or replace function public.approve_station_candidate(
 p_candidate_id uuid, p_display_name text,
 p_latitude double precision, p_longitude double precision,
 p_evidence_url text, p_verification_note text, p_confirm_benzine95 boolean
) returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare v_candidate public.station_candidates%rowtype; v_station_id uuid;
begin
 if not private.is_puregas_admin() then
   raise exception 'Admin permission required' using errcode = '42501';
 end if;
 if p_confirm_benzine95 is distinct from true then
   raise exception 'Explicit confirmation of ethanol-free Benzine 95 is required';
 end if;
 if p_latitude is null or p_longitude is null
    or p_latitude not between 5 and 21 or p_longitude not between 97 and 106 then
   raise exception 'Valid Thailand GPS coordinates are required';
 end if;
 if length(trim(coalesce(p_display_name,''))) not between 3 and 120 then
   raise exception 'Station display name must contain 3-120 characters';
 end if;
 if p_evidence_url is null or p_evidence_url !~ '^https://[^ ]{4,}$'
    or length(p_evidence_url)>1500 then
   raise exception 'HTTPS evidence link to exact station and fuel product is required';
 end if;
 if length(trim(coalesce(p_verification_note,''))) < 20 then
   raise exception 'Explain exact grade and date of verification (at least 20 characters)';
 end if;
 select * into v_candidate from public.station_candidates
   where id=p_candidate_id and review_status='needs_verification' for update;
 if not found then raise exception 'Candidate is no longer pending review'; end if;
 if v_candidate.fuel_to_check <> 'benzine_95' then
   raise exception 'This approval only verifies ethanol-free Benzine 95';
 end if;
 insert into public.stations (
   name,brand,province,address,latitude,longitude,fuel_type,fuel_types,
   status,submitted_by,reviewed_at,last_verified_at,notes,source_candidate_id
 ) values (
   trim(p_display_name),v_candidate.brand,v_candidate.province,v_candidate.address,
   p_latitude,p_longitude,'benzine_95',array['benzine_95']::text[],
   'approved',auth.uid(),now(),now(),
   left('ยืนยันเบนซิน 95 ไม่มีเอทานอล: '||trim(p_verification_note)
      ||' | หลักฐาน: '||p_evidence_url,1000),
   v_candidate.id
 ) returning id into v_station_id;
 update public.station_candidates
   set review_status='confirmed', verification_note=trim(p_verification_note),
       evidence_url=p_evidence_url, verified_at=now(),
       latitude=p_latitude, longitude=p_longitude, published_station_id=v_station_id
   where id=v_candidate.id;
 return v_station_id;
end
$$;
revoke all on function public.approve_station_candidate(uuid,text,double precision,double precision,text,text,boolean) from public,anon;
grant execute on function public.approve_station_candidate(uuid,text,double precision,double precision,text,text,boolean) to authenticated;
