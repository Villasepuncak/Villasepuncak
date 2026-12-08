-- =====================================================================
-- Villa Sepuncak — schema upgrade + security (applied 2026-12-08)
--  * New villa columns (visibility, ordering, weekend price, maps link,
--    English translations, timestamps)
--  * site_config.settings (all editable homepage content in one JSON)
--  * villa_stats (automatic view / WhatsApp-click counters)
--  * Row Level Security: the public website can only READ.
--    Writes need the dashboard key header (x-dashboard-key), which only
--    dashboard.html sends. Only the SHA-256 hash of the key is stored here.
-- =====================================================================

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;

-- ---------- Dashboard key check ----------
create or replace function private.is_dashboard()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    encode(
      extensions.digest(
        coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-dashboard-key', ''),
        'sha256'),
      'hex') = 'b73fc774862ffd0014b5d14255bc00b489d7f6ddd625b251480460a5dbda6c42',
    false);
$$;
revoke all on function private.is_dashboard() from public;
grant execute on function private.is_dashboard() to anon, authenticated, service_role;

-- ---------- villas: new columns ----------
alter table public.villas
  add column if not exists is_active     boolean     not null default true,
  add column if not exists sort_order    integer     not null default 0,
  add column if not exists price_weekend bigint,
  add column if not exists maps_url      text,
  add column if not exists translations  jsonb       not null default '{}'::jsonb,
  add column if not exists created_at    timestamptz not null default now(),
  add column if not exists updated_at    timestamptz not null default now();

-- duplicate, unused lowercase column (all zeros) left by the old tool
alter table public.villas drop column if exists bookingsthismonth;

update public.villas v
   set sort_order = s.rn
  from (select id, row_number() over (order by id) as rn from public.villas) s
 where s.id = v.id and v.sort_order = 0;

create or replace function private.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists villas_touch_updated_at on public.villas;
create trigger villas_touch_updated_at
  before update on public.villas
  for each row execute function private.touch_updated_at();

-- ---------- site_config: settings JSON ----------
alter table public.site_config
  add column if not exists settings   jsonb       not null default '{}'::jsonb,
  add column if not exists updated_at timestamptz not null default now();

insert into public.site_config (id, logo_url, hero_images)
values (1, '', '[]'::jsonb)
on conflict (id) do nothing;

drop trigger if exists site_config_touch_updated_at on public.site_config;
create trigger site_config_touch_updated_at
  before update on public.site_config
  for each row execute function private.touch_updated_at();

-- ---------- villa_stats: automatic popularity ----------
create table if not exists public.villa_stats (
  villa_id  bigint  not null references public.villas(id) on delete cascade,
  day       date    not null default ((now() at time zone 'Asia/Jakarta')::date),
  views     integer not null default 0,
  wa_clicks integer not null default 0,
  primary key (villa_id, day)
);
alter table public.villa_stats enable row level security;
revoke all on public.villa_stats from anon, authenticated;

create or replace function public.track_villa(p_villa bigint, p_kind text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_kind not in ('view', 'wa') then
    return;
  end if;
  insert into public.villa_stats (villa_id, day, views, wa_clicks)
  values (p_villa, (now() at time zone 'Asia/Jakarta')::date,
          (p_kind = 'view')::int, (p_kind = 'wa')::int)
  on conflict (villa_id, day) do update
     set views     = public.villa_stats.views + excluded.views,
         wa_clicks = public.villa_stats.wa_clicks + excluded.wa_clicks;
exception when foreign_key_violation then
  return;
end;
$$;
revoke all on function public.track_villa(bigint, text) from public;
grant execute on function public.track_villa(bigint, text) to anon, authenticated;

create or replace function public.villa_stats_summary(p_days integer default 30)
returns table (villa_id bigint, views bigint, wa_clicks bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select s.villa_id, sum(s.views)::bigint, sum(s.wa_clicks)::bigint
    from public.villa_stats s
   where s.day > ((now() at time zone 'Asia/Jakarta')::date - greatest(1, least(coalesce(p_days, 30), 366)))
   group by s.villa_id;
$$;
revoke all on function public.villa_stats_summary(integer) from public;
grant execute on function public.villa_stats_summary(integer) to anon, authenticated;

-- one-call reorder for the dashboard (RLS still applies: invoker rights)
create or replace function public.reorder_villas(p_ids bigint[])
returns void
language sql
security invoker
set search_path = ''
as $$
  update public.villas v
     set sort_order = x.ord
    from unnest(p_ids) with ordinality as x(id, ord)
   where v.id = x.id;
$$;
revoke all on function public.reorder_villas(bigint[]) from public;
grant execute on function public.reorder_villas(bigint[]) to anon, authenticated;

-- ---------- Row Level Security ----------
alter table public.villas      enable row level security;
alter table public.site_config enable row level security;

revoke truncate, references, trigger on public.villas, public.site_config from anon, authenticated;

drop policy if exists villas_read             on public.villas;
drop policy if exists villas_dashboard_insert on public.villas;
drop policy if exists villas_dashboard_update on public.villas;
drop policy if exists villas_dashboard_delete on public.villas;

create policy villas_read on public.villas
  for select to anon, authenticated
  using (is_active or (select private.is_dashboard()));
create policy villas_dashboard_insert on public.villas
  for insert to anon, authenticated
  with check ((select private.is_dashboard()));
create policy villas_dashboard_update on public.villas
  for update to anon, authenticated
  using ((select private.is_dashboard()))
  with check ((select private.is_dashboard()));
create policy villas_dashboard_delete on public.villas
  for delete to anon, authenticated
  using ((select private.is_dashboard()));

drop policy if exists site_read             on public.site_config;
drop policy if exists site_dashboard_insert on public.site_config;
drop policy if exists site_dashboard_update on public.site_config;
drop policy if exists site_dashboard_delete on public.site_config;

create policy site_read on public.site_config
  for select to anon, authenticated using (true);
create policy site_dashboard_insert on public.site_config
  for insert to anon, authenticated
  with check ((select private.is_dashboard()));
create policy site_dashboard_update on public.site_config
  for update to anon, authenticated
  using ((select private.is_dashboard()))
  with check ((select private.is_dashboard()));
create policy site_dashboard_delete on public.site_config
  for delete to anon, authenticated
  using ((select private.is_dashboard()));

-- ---------- Storage: anyone can view, only the dashboard can change ----------
drop policy if exists "villas 1lj11wl_1" on storage.objects;
drop policy if exists "villas 1lj11wl_2" on storage.objects;
drop policy if exists "villas 1lj11wl_3" on storage.objects;
drop policy if exists "site 23o7b_1"     on storage.objects;
drop policy if exists "site 23o7b_2"     on storage.objects;
drop policy if exists "site 23o7b_3"     on storage.objects;
drop policy if exists vs_dashboard_insert on storage.objects;
drop policy if exists vs_dashboard_update on storage.objects;
drop policy if exists vs_dashboard_delete on storage.objects;

create policy vs_dashboard_insert on storage.objects
  for insert to anon, authenticated
  with check (bucket_id in ('villas', 'site') and (select private.is_dashboard()));
create policy vs_dashboard_update on storage.objects
  for update to anon, authenticated
  using      (bucket_id in ('villas', 'site') and (select private.is_dashboard()))
  with check (bucket_id in ('villas', 'site') and (select private.is_dashboard()));
create policy vs_dashboard_delete on storage.objects
  for delete to anon, authenticated
  using (bucket_id in ('villas', 'site') and (select private.is_dashboard()));

update storage.buckets
   set file_size_limit = 15728640,
       allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
 where id in ('villas', 'site');
