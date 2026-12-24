-- MFit v260, already applied: only the rights the app really uses.
revoke truncate, references, trigger on table public.mfit_user_data from anon, authenticated;
revoke all on table public.push_subscriptions from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
alter table public.mfit_user_data add constraint mfit_data_max_size check (pg_column_size(data) <= 8388608);
