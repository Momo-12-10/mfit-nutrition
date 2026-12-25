-- MFit v270, already applied: trainer mode. Encrypted letters between two members of the same friends group.
-- Table public.mfit_box is closed; only mfit_box_put and mfit_box_get reach it, both check the member secret.
create table if not exists public.mfit_box (
  code text not null,
  sender text not null,
  recipient text not null,
  kind text not null check (kind in ('plan','stat')),
  body text not null check (length(body) between 20 and 12000),
  updated_at timestamptz not null default now(),
  primary key (code, sender, recipient, kind),
  foreign key (code, sender) references public.mfit_circle (code, member) on delete cascade,
  foreign key (code, recipient) references public.mfit_circle (code, member) on delete cascade
);
create index if not exists mfit_box_recipient on public.mfit_box (code, recipient);
alter table public.mfit_box enable row level security;
revoke all on table public.mfit_box from public, anon, authenticated;

create or replace function public.mfit_box_put(p_code text, p_member text, p_secret text, p_to text, p_kind text, p_body text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if p_code is null or p_member is null or p_secret is null or p_to is null or p_to = p_member
     or p_kind is null or p_kind not in ('plan','stat')
     or (p_body is not null and (pg_catalog.length(p_body) not between 20 and 12000 or p_body !~ '^[A-Za-z0-9_.-]+$')) then
    raise exception 'mfit_bad';
  end if;
  if not exists (select 1 from public.mfit_circle where code = p_code and member = p_member
     and secret_hash = pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p_secret, 'UTF8')), 'hex')) then
    raise exception 'mfit_denied';
  end if;
  if p_body is null then
    delete from public.mfit_box where code = p_code and sender = p_member and recipient = p_to and kind = p_kind;
    return true;
  end if;
  if not exists (select 1 from public.mfit_circle where code = p_code and member = p_to) then
    raise exception 'mfit_gone';
  end if;
  insert into public.mfit_box (code, sender, recipient, kind, body) values (p_code, p_member, p_to, p_kind, p_body)
  on conflict (code, sender, recipient, kind) do update set body = excluded.body, updated_at = pg_catalog.now();
  return true;
end $$;

create or replace function public.mfit_box_get(p_code text, p_member text, p_secret text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.mfit_circle where code = p_code and member = p_member
     and secret_hash = pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p_secret, 'UTF8')), 'hex')) then
    raise exception 'mfit_denied';
  end if;
  return (select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('from', sender, 'kind', kind, 'body', body)), '[]'::jsonb)
          from public.mfit_box where code = p_code and recipient = p_member);
end $$;

revoke all on function public.mfit_box_put(text, text, text, text, text, text) from public;
revoke all on function public.mfit_box_get(text, text, text) from public;
grant execute on function public.mfit_box_put(text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.mfit_box_get(text, text, text) to anon, authenticated;
notify pgrst, 'reload schema';
