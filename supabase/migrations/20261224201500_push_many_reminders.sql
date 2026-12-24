-- MFit v264, already applied: several reminders a day per device.
alter table public.push_subscriptions add column if not exists last_sent jsonb not null default '{}'::jsonb;
create or replace function public.mfit_push_claim(p_endpoint text, p_key text, p_date text)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  if p_key !~ '^[a-z]{3,10}@[0-2][0-9]:[0-5][0-9]$' or p_date !~ '^\d{4}-\d{2}-\d{2}$' then return false; end if;
  update public.push_subscriptions
     set last_sent = (select coalesce(pg_catalog.jsonb_object_agg(e.key, e.value), '{}'::jsonb)
                        from pg_catalog.jsonb_each(last_sent) e where e.value #>> '{}' = p_date)
                     || pg_catalog.jsonb_build_object(p_key, p_date)
   where endpoint = p_endpoint and coalesce(last_sent ->> p_key, '') <> p_date;
  return found;
end $$;
revoke all on function public.mfit_push_claim(text, text, text) from public, anon, authenticated;
grant execute on function public.mfit_push_claim(text, text, text) to service_role;
