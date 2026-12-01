-- Research queue only. Source directories DO NOT prove a station sells Benzine 95.
-- For new environments after 0001 and 0002. Already applied to production on 2026-12-01.
create table if not exists public.station_candidates (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 3 and 180),
  brand text not null default 'Unknown',
  province text not null,
  address text,
  latitude double precision check (latitude between 5 and 21),
  longitude double precision check (longitude between 97 and 106),
  fuel_to_check text not null default 'benzine_95'
    check (fuel_to_check in ('benzine_95','bangchak_hi_premium_98_plus')),
  source_url text not null check (source_url like 'https://%'),
  source_name text not null,
  source_checked_at date not null default current_date,
  review_status text not null default 'needs_verification'
    check (review_status in ('needs_verification','confirmed','rejected')),
  verification_note text,
  created_at timestamptz not null default now(),
  unique(name,province,source_url)
);
alter table public.station_candidates enable row level security;
do $$
begin
 if not exists(select 1 from pg_policies where schemaname='public'
   and tablename='station_candidates' and policyname='Admins only see candidates') then
   create policy "Admins only see candidates" on public.station_candidates
     for select to authenticated using(private.is_puregas_admin());
 end if;
 if not exists(select 1 from pg_policies where schemaname='public'
   and tablename='station_candidates' and policyname='Admins only manage candidates') then
   create policy "Admins only manage candidates" on public.station_candidates
     for update to authenticated using(private.is_puregas_admin())
     with check(private.is_puregas_admin());
 end if;
end $$;
revoke all on public.station_candidates from anon;
grant select,update on public.station_candidates to authenticated;
comment on table public.station_candidates is
 'Admin-only research queue. Directory presence does not prove Benzine 95 availability. Requires branch-level fuel evidence before adding a public verified station.';
