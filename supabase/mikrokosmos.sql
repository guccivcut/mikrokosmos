-- Mikrokosmos: one-day participation sky. Run in a dedicated Supabase project.
-- Public metadata only; screenshot bytes are private, never returned by public API.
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
create schema if not exists mikrokosmos_private;
revoke all on schema mikrokosmos_private from public, anon, authenticated;
create table if not exists mikrokosmos_private.proofs (
  star_id uuid primary key references public.mikrokosmos_stars(id) on delete cascade,
  kind text not null check (kind in ('streaming','buying')),
  jpeg bytea not null check (octet_length(jpeg) between 4 and 100000)
);
alter table mikrokosmos_private.proofs enable row level security;
revoke all on mikrokosmos_private.proofs from public, anon, authenticated;
alter table public.mikrokosmos_stars enable row level security;
revoke all on public.mikrokosmos_stars from public, anon, authenticated;
grant select on public.mikrokosmos_stars to anon, authenticated;
drop policy if exists "Our Mikrokosmos public sky" on public.mikrokosmos_stars;
create policy "Our Mikrokosmos public sky" on public.mikrokosmos_stars for select to anon, authenticated using (true);
-- One atomic write; no direct insert, update, delete or proof read by visitors.
-- Global cap protects free database storage. 3,000 x 100 KB = 300 MB proof payload max.
create or replace function public.light_mikrokosmos_star(p_id uuid,p_x double precision,p_y double precision,p_color text,p_name text,p_kind text,p_proof text)
returns public.mikrokosmos_stars
language plpgsql security definer set search_path = ''
as $$
declare result public.mikrokosmos_stars; bytes bytea;
begin
  if p_id is null or p_x is null or p_y is null or p_color is null or p_kind is null
     or p_proof is null or length(p_proof)>133336 then
    raise exception 'Invalid submission';
  end if;
  -- Serialize the capacity check and make network retries idempotent.
  perform pg_catalog.pg_advisory_xact_lock(6132013);
  select * into result from public.mikrokosmos_stars where id=p_id;
  if found then return result; end if;
  if (select count(*) from public.mikrokosmos_stars)>=3000 then
    raise exception 'Campaign submission capacity reached';
  end if;
  bytes := pg_catalog.decode(p_proof,'base64');
  if pg_catalog.octet_length(bytes) not between 4 and 100000
     or pg_catalog.substring(bytes,1,3) <> pg_catalog.decode('ffd8ff','hex') then
    raise exception 'Invalid or oversized JPEG screenshot';
  end if;
  insert into public.mikrokosmos_stars(id,x,y,color,name)
  values(p_id,p_x,p_y,p_color,left(btrim(coalesce(p_name,'')),40))
  returning * into result;
  insert into mikrokosmos_private.proofs(star_id,kind,jpeg) values(p_id,p_kind,bytes);
  return result;
end $$;
revoke all on function public.light_mikrokosmos_star(uuid,double precision,double precision,text,text,text,text) from public, anon, authenticated;
grant execute on function public.light_mikrokosmos_star(uuid,double precision,double precision,text,text,text,text) to anon, authenticated;
commit;
-- Organizer only: private proof metadata (do not publish query results).
-- select star_id,kind,octet_length(jpeg) from mikrokosmos_private.proofs;
-- To close submissions after the campaign, revoke execute on the function from anon, authenticated.
