-- MFit v259: Freundesgruppe (Bestenliste). Einmal im Supabase SQL Editor ausfuehren.
-- Danach alle neueren Dateien aus supabase/migrations ausfuehren, sie ersetzen Teile hiervon.
-- Aendert keine bestehende Tabelle. Mehrfaches Ausfuehren ist unschaedlich.
create table if not exists public.mfit_circle (
  code text not null,
  member text not null,
  secret_hash text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (code, member)
);
create index if not exists mfit_circle_updated on public.mfit_circle (updated_at);

-- Niemand darf die Tabelle direkt lesen oder schreiben, nur ueber die zwei Funktionen unten.
alter table public.mfit_circle enable row level security;
revoke all on table public.mfit_circle from public, anon, authenticated;

create or replace function public.mfit_circle_sync(p_code text, p_member text, p_secret text, p_data jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare h text; old text;
begin
  if p_code is null or p_code !~ '^[A-Z2-9]{16}$' or p_member is null or p_member !~ '^[a-z0-9]{6,12}$'
     or p_secret is null or p_secret !~ '^[a-z0-9]{24,64}$' or p_data is null
     or pg_catalog.jsonb_typeof(p_data) <> 'object' or pg_catalog.length(p_data::text) > 4000 then
    raise exception 'mfit_bad';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(p_code));
  h := pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p_secret, 'UTF8')), 'hex');
  delete from public.mfit_circle where updated_at < pg_catalog.now() - interval '60 days';
  select secret_hash into old from public.mfit_circle where code = p_code and member = p_member;
  if old is null then
    if (select pg_catalog.count(*) from public.mfit_circle where code = p_code) >= 20
       or (select pg_catalog.count(*) from public.mfit_circle) >= 20000 then
      raise exception 'mfit_full';
    end if;
    insert into public.mfit_circle (code, member, secret_hash, data) values (p_code, p_member, h, p_data);
  elsif old <> h then
    raise exception 'mfit_denied';
  else
    update public.mfit_circle set data = p_data, updated_at = pg_catalog.now() where code = p_code and member = p_member;
  end if;
  return (select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('id', member, 'data', data)), '[]'::jsonb)
          from public.mfit_circle where code = p_code);
end $$;

create or replace function public.mfit_circle_leave(p_code text, p_member text, p_secret text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  delete from public.mfit_circle where code = p_code and member = p_member
    and secret_hash = pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p_secret, 'UTF8')), 'hex');
  return found;
end $$;

revoke all on function public.mfit_circle_sync(text, text, text, jsonb) from public;
revoke all on function public.mfit_circle_leave(text, text, text) from public;
grant execute on function public.mfit_circle_sync(text, text, text, jsonb) to anon, authenticated;
grant execute on function public.mfit_circle_leave(text, text, text) to anon, authenticated;
notify pgrst, 'reload schema';
