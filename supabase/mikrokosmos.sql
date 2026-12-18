-- Mikrokosmos: shared participation sky. Run once in a dedicated Supabase project.
-- Screenshot files never leave a participant's browser; only public star metadata is stored.
begin;
create table if not exists public.mikrokosmos_stars (
  seq bigint generated always as identity primary key,
  id uuid not null unique,
  x double precision not null check (x between 0 and 100),
  y double precision not null check (y between 0 and 100),
  color text not null check (color in ('#e4c8ff','#cfb3ff','#bea0ed','#a9a0f8','#d598ef','#bd87cc','#b892ed','#a57aef','#8e83eb','#9f68c9','#8d55dd','#cf75ee','#ae65b8','#9860a8','#7864d4','#764cbd','#e9dfff','#dea5eb')),
  name text not null default '' check (char_length(name)<=40),
  created_at timestamptz not null default now()
);
alter table public.mikrokosmos_stars enable row level security;
revoke all on public.mikrokosmos_stars from public, anon, authenticated;
grant select on public.mikrokosmos_stars to anon, authenticated;
drop policy if exists "Our Mikrokosmos public sky" on public.mikrokosmos_stars;
create policy "Our Mikrokosmos public sky" on public.mikrokosmos_stars for select to anon, authenticated using (true);
-- Anonymous visitors can create a star, but cannot update or delete existing stars.
-- A unique request ID supports safe retries. The global cap bounds public writes.
-- This is a participation feature, not proof verification or abuse-proof voting.
create or replace function public.light_mikrokosmos_star(p_id uuid,p_x double precision,p_y double precision,p_color text,p_name text)
returns public.mikrokosmos_stars
language plpgsql security definer set search_path = ''
as $$
declare result public.mikrokosmos_stars;
begin
  if p_id is null or p_x is null or p_y is null or p_color is null or length(coalesce(p_name,''))>40 then
    raise exception 'Invalid submission';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(6132013);
  select * into result from public.mikrokosmos_stars where id=p_id;
  if found then return result; end if;
  if (select count(*) from public.mikrokosmos_stars)>=20000 then
    raise exception 'Campaign submission capacity reached';
  end if;
  insert into public.mikrokosmos_stars(id,x,y,color,name)
  values(p_id,p_x,p_y,p_color,btrim(coalesce(p_name,'')))
  returning * into result;
  return result;
end $$;
revoke all on function public.light_mikrokosmos_star(uuid,double precision,double precision,text,text) from public, anon, authenticated;
grant execute on function public.light_mikrokosmos_star(uuid,double precision,double precision,text,text) to anon, authenticated;
commit;
-- At the end of the event, the organizer can close submissions:
-- revoke execute on function public.light_mikrokosmos_star(uuid,double precision,double precision,text,text) from anon, authenticated;
