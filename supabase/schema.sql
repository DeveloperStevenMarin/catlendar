-- Run once in Supabase SQL Editor as the project owner.
-- No end-user account is required. Access is via two random private keys.
begin;
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create schema if not exists catlendar_private;
revoke all on schema catlendar_private from public, anon, authenticated;
create table if not exists catlendar_private.workspaces (
  id uuid primary key default gen_random_uuid(),
  editor_hash bytea not null unique,
  viewer_hash bytea not null unique,
  state jsonb,
  revision bigint not null default 0,
  updated_at timestamptz not null default now()
);
create table if not exists catlendar_private.photos (
  workspace_id uuid not null references catlendar_private.workspaces(id) on delete cascade,
  id uuid not null,
  data text not null check (length(data)<=1800000),
  created_at timestamptz not null default now(),
  primary key(workspace_id,id)
);
alter table catlendar_private.workspaces enable row level security;
alter table catlendar_private.photos enable row level security;
revoke all on all tables in schema catlendar_private from public, anon, authenticated;

create or replace function public.catlendar_read(p_token text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare w catlendar_private.workspaces%rowtype; h bytea;
begin
 if p_token is null or p_token !~ '^[0-9a-f]{64}$' then raise exception 'Llave inválida'; end if;
 h:=extensions.digest(p_token,'sha256');
 select * into w from catlendar_private.workspaces where editor_hash=h or viewer_hash=h;
 if not found then raise exception 'Llave inválida'; end if;
 return jsonb_build_object('state',w.state,'revision',w.revision,'role',case when w.editor_hash=h then 'editor' else 'viewer' end);
end $$;
create or replace function public.catlendar_save(p_token text,p_state jsonb,p_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare new_rev bigint;
begin
 if p_token is null or p_token !~ '^[0-9a-f]{64}$' then raise exception 'Llave inválida'; end if;
 if p_state is null or jsonb_typeof(p_state)<>'object' or p_state->>'version' is distinct from '2' or octet_length(p_state::text)>5000000 then raise exception 'Datos inválidos o demasiado grandes'; end if;
 update catlendar_private.workspaces set state=p_state,revision=revision+1,updated_at=now()
 where editor_hash=extensions.digest(p_token,'sha256') and revision=p_revision returning revision into new_rev;
 if not found then
  if not exists(select 1 from catlendar_private.workspaces where editor_hash=extensions.digest(p_token,'sha256')) then raise exception 'Sin permiso de edición'; end if;
  raise exception 'Conflicto de revisión: otro dispositivo guardó cambios';
 end if;
 return jsonb_build_object('revision',new_rev);
end $$;
create or replace function public.catlendar_put_photo(p_token text,p_id uuid,p_data text)
returns boolean language plpgsql security definer set search_path='' as $$
declare wid uuid;
begin
 if p_token is null or p_token !~ '^[0-9a-f]{64}$' then raise exception 'Llave inválida'; end if;
 if p_id is null or p_data is null or length(p_data)>1800000 or p_data !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$' then raise exception 'Foto inválida'; end if;
 select id into wid from catlendar_private.workspaces where editor_hash=extensions.digest(p_token,'sha256');
 if not found then raise exception 'Sin permiso de edición'; end if;
 insert into catlendar_private.photos(workspace_id,id,data) values(wid,p_id,p_data)
 on conflict(workspace_id,id) do update set data=excluded.data;
 return true;
end $$;
create or replace function public.catlendar_get_photo(p_token text,p_id uuid)
returns text language plpgsql security definer set search_path='' as $$
declare wid uuid; result text; h bytea;
begin
 if p_token is null or p_token !~ '^[0-9a-f]{64}$' then raise exception 'Llave inválida'; end if;
 h:=extensions.digest(p_token,'sha256');
 select id into wid from catlendar_private.workspaces where editor_hash=h or viewer_hash=h;
 if not found then raise exception 'Llave inválida'; end if;
 select data into result from catlendar_private.photos where workspace_id=wid and id=p_id;
 return result;
end $$;
revoke all on function public.catlendar_read(text) from public, anon, authenticated;
revoke all on function public.catlendar_save(text,jsonb,bigint) from public, anon, authenticated;
revoke all on function public.catlendar_put_photo(text,uuid,text) from public, anon, authenticated;
revoke all on function public.catlendar_get_photo(text,uuid) from public, anon, authenticated;
grant execute on function public.catlendar_read(text),public.catlendar_save(text,jsonb,bigint),public.catlendar_put_photo(text,uuid,text),public.catlendar_get_photo(text,uuid) to anon, authenticated;
commit;

-- Provision a new private workspace separately, once, from the SQL editor:
-- WITH keys AS MATERIALIZED (
--  SELECT encode(extensions.gen_random_bytes(32),'hex') AS editor_key,
--         encode(extensions.gen_random_bytes(32),'hex') AS viewer_key
-- ), created AS (
--  INSERT INTO catlendar_private.workspaces(editor_hash,viewer_hash)
--  SELECT extensions.digest(editor_key,'sha256'),extensions.digest(viewer_key,'sha256') FROM keys
--  RETURNING id
-- )
-- SELECT id,editor_key,viewer_key FROM created CROSS JOIN keys;
-- Save the results privately. Never commit the access keys or service_role key.
