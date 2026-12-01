-- Applied to production 2026-12-01. Allow users to see *unverified* directory listings
-- separately from stations which have been confirmed and positioned on the map.
create policy "Public can view unverified research candidates" on public.station_candidates
 for select to anon,authenticated using(review_status='needs_verification');
grant select on public.station_candidates to anon;
-- This change does NOT confirm any station sells ethanol-free Benzine 95.