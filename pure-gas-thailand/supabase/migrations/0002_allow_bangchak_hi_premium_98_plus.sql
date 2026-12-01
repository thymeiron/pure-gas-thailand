-- Apply after 0001 through the project's migration workflow.
-- Keep the existing benzine_95 default, rows, and RLS policies.
begin;

alter table public.stations
  drop constraint stations_fuel_type_check,
  add constraint stations_fuel_type_check
    check (fuel_type in ('benzine_95', 'bangchak_hi_premium_98_plus'));

commit;
