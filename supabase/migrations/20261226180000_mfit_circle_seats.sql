-- MFit, NOT APPLIED YET. Only after the owner said yes and after the app version that keeps old group secrets is online.
-- A seat in a friends group that became free (left, or 60 days without opening) can only be taken again with its old secret.
-- Kept for 12 months: group code, member number, hash of the secret. No name, no trainings.
create table if not exists public.mfit_circle_gone (
  code text not null,
  member text not null,
  secret_hash text not null,
  gone_at timestamptz not null default now(),
  primary key (code, member)
);
create index if not exists mfit_circle_gone_at on public.mfit_circle_gone (gone_at);
alter table public.mfit_circle_gone enable row level security;
revoke all on table public.mfit_circle_gone from public, anon, authenticated;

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
  with d as (delete from public.mfit_circle where updated_at < pg_catalog.now() - interval '60 days' returning code, member, secret_hash)
  insert into public.mfit_circle_gone (code, member, secret_hash) select d.code, d.member, d.secret_hash from d
  on conflict (code, member) do update set secret_hash = excluded.secret_hash, gone_at = pg_catalog.now();
  delete from public.mfit_circle_gone where gone_at < pg_catalog.now() - interval '12 months';
  select secret_hash into old from public.mfit_circle where code = p_code and member = p_member;
  if old is null then
    if exists (select 1 from public.mfit_circle_gone where code = p_code and member = p_member and secret_hash <> h) then
      raise exception 'mfit_denied';
    end if;
    if (select pg_catalog.count(*) from public.mfit_circle where code = p_code) >= 20
       or (select pg_catalog.count(*) from public.mfit_circle_gone where code = p_code and member <> p_member) >= 200
       or (select pg_catalog.count(*) from public.mfit_circle) >= 20000 then
      raise exception 'mfit_full';
    end if;
    delete from public.mfit_circle_gone where code = p_code and member = p_member;
    -- never more than 100000 notes: the oldest ones go first, nobody gets locked out because of that
    delete from public.mfit_circle_gone where (code, member) in
      (select g.code, g.member from public.mfit_circle_gone g order by g.gone_at desc offset 100000);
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
  with d as (delete from public.mfit_circle where code = p_code and member = p_member
    and secret_hash = pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p_secret, 'UTF8')), 'hex') returning code, member, secret_hash)
  insert into public.mfit_circle_gone (code, member, secret_hash) select d.code, d.member, d.secret_hash from d
  on conflict (code, member) do update set secret_hash = excluded.secret_hash, gone_at = pg_catalog.now();
  return found;
end $$;

revoke all on function public.mfit_circle_sync(text, text, text, jsonb) from public;
revoke all on function public.mfit_circle_leave(text, text, text) from public;
grant execute on function public.mfit_circle_sync(text, text, text, jsonb) to anon, authenticated;
grant execute on function public.mfit_circle_leave(text, text, text) to anon, authenticated;
notify pgrst, 'reload schema';
