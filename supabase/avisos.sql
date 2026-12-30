-- Avisos del minino con la app cerrada. Pégalo completo en el SQL Editor de Supabase y pulsa Run. Se puede repetir sin problema.
-- No cambia ni borra los avances. Cada celular firma sus propios permisos de envío: aquí no se guarda ninguna clave secreta.
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;
begin;
create table if not exists catlendar_private.devices (
  id uuid primary key,
  workspace_id uuid not null references catlendar_private.workspaces(id) on delete cascade,
  endpoint text not null check (length(endpoint)<=1000),
  public_key text not null,
  passes jsonb not null,
  last_title text, last_body text, last_request bigint,
  updated_at timestamptz not null default now()
);
create table if not exists catlendar_private.notices (
  workspace_id uuid not null references catlendar_private.workspaces(id) on delete cascade,
  at timestamptz not null,
  title text not null,
  body text not null,
  primary key(workspace_id,at)
);
create index if not exists notices_at on catlendar_private.notices(at);
alter table catlendar_private.devices enable row level security;
alter table catlendar_private.notices enable row level security;
revoke all on catlendar_private.devices,catlendar_private.notices from public, anon, authenticated;

create or replace function catlendar_private.editor(p_token text)
returns uuid language plpgsql set search_path='' as $$
declare wid uuid;
begin
 if p_token is null or p_token !~ '^[0-9a-f]{64}$' then raise exception 'Llave inválida'; end if;
 select id into wid from catlendar_private.workspaces where editor_hash=extensions.digest(p_token,'sha256');
 if not found then raise exception 'Sin permiso de edición'; end if;
 return wid;
end $$;

-- Manda la señal a un celular. Va vacía: el texto lo pide el propio celular con catlendar_notice.
create or replace function catlendar_private.ring(p_device uuid,p_title text,p_body text)
returns boolean language plpgsql set search_path='' as $$
declare d catlendar_private.devices%rowtype; pass text; e bigint:=extract(epoch from now());
begin
 select * into d from catlendar_private.devices where id=p_device;
 if not found then return false; end if;
 select x->>'t' into pass from jsonb_array_elements(d.passes) x
  where (x->>'e')::bigint between e+60 and e+82800 order by (x->>'e')::bigint desc limit 1;
 if pass is null then return false; end if;
 update catlendar_private.devices set last_title=p_title,last_body=p_body,last_request=
  net.http_post(url:=d.endpoint,body:=null::jsonb,params:='{}'::jsonb,
   headers:=jsonb_build_object('TTL','1800','Urgency','high','Authorization','vapid t='||pass||', k='||d.public_key),timeout_milliseconds:=10000)
  where id=p_device;
 return true;
end $$;

create or replace function catlendar_private.ring_due()
returns void language plpgsql set search_path='' as $$
declare n record;
begin
 -- Celulares que quitaron el permiso o borraron la app.
 delete from catlendar_private.devices d using net._http_response r where r.id=d.last_request and r.status_code in (404,410);
 for n in with gone as (delete from catlendar_private.notices where at<=now() returning *)
  select distinct on (g.workspace_id) d.id,g.title,g.body,g.workspace_id from gone g join catlendar_private.workspaces w on w.id=g.workspace_id
   join catlendar_private.devices d on d.workspace_id=g.workspace_id
   where g.at>now()-interval '20 minutes' order by g.workspace_id,g.at desc
 loop
  perform catlendar_private.ring(d.id,n.title,n.body) from catlendar_private.devices d where d.workspace_id=n.workspace_id;
 end loop;
end $$;

-- Guarda los próximos avisos de un espacio. Reemplaza los anteriores.
create or replace function public.catlendar_plan(p_token text,p_plan jsonb)
returns integer language plpgsql security definer set search_path='' as $$
declare wid uuid:=catlendar_private.editor(p_token);
begin
 if p_plan is null or jsonb_typeof(p_plan)<>'array' or jsonb_array_length(p_plan)>400 then raise exception 'Avisos inválidos'; end if;
 delete from catlendar_private.notices where workspace_id=wid;
 insert into catlendar_private.notices(workspace_id,at,title,body)
  select wid,(x->>'at')::timestamptz,left(x->>'title',80),left(x->>'body',240) from jsonb_array_elements(p_plan) x
  where (x->>'at')::timestamptz between now() and now()+interval '16 days' on conflict do nothing;
 return (select count(*) from catlendar_private.devices where workspace_id=wid);
end $$;

-- Registra este celular. Solo admite los servicios de avisos de los navegadores.
create or replace function public.catlendar_device(p_token text,p_device uuid,p_endpoint text,p_key text,p_passes jsonb)
returns boolean language plpgsql security definer set search_path='' as $$
declare wid uuid:=catlendar_private.editor(p_token);
begin
 if p_device is null or p_endpoint is null or p_endpoint !~ '^https://(fcm\.googleapis\.com|web\.push\.apple\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.notify\.windows\.com)/[!-~]+$' then raise exception 'Celular no compatible'; end if;
 if p_key is null or p_key !~ '^[A-Za-z0-9_-]{87}$' or p_passes is null or jsonb_typeof(p_passes)<>'array' or jsonb_array_length(p_passes)>60 or octet_length(p_passes::text)>40000 then raise exception 'Permiso de avisos inválido'; end if;
 insert into catlendar_private.devices(id,workspace_id,endpoint,public_key,passes) values(p_device,wid,p_endpoint,p_key,p_passes)
 on conflict(id) do update set workspace_id=excluded.workspace_id,endpoint=excluded.endpoint,public_key=excluded.public_key,passes=excluded.passes,updated_at=now();
 delete from catlendar_private.devices where workspace_id=wid and id not in (select id from catlendar_private.devices where workspace_id=wid order by updated_at desc limit 8);
 return true;
end $$;
create or replace function public.catlendar_device_off(p_token text,p_device uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 delete from catlendar_private.devices where id=p_device and workspace_id=catlendar_private.editor(p_token);
 return found;
end $$;
create or replace function public.catlendar_ring_me(p_token text,p_device uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare wid uuid:=catlendar_private.editor(p_token);
begin
 if not exists(select 1 from catlendar_private.devices where id=p_device and workspace_id=wid) then return false; end if;
 return catlendar_private.ring(p_device,'¡Miau!','Así te avisará tu minino cuando toque un cuidado.');
end $$;
-- El celular pregunta qué decir. Su código es privado y solo él lo conoce.
create or replace function public.catlendar_notice(p_device uuid)
returns jsonb language sql security definer set search_path='' as $$
 select jsonb_build_object('title',last_title,'body',last_body) from catlendar_private.devices where id=p_device and last_title is not null
$$;
revoke all on all functions in schema catlendar_private from public, anon, authenticated;
revoke all on function public.catlendar_plan(text,jsonb),public.catlendar_device(text,uuid,text,text,jsonb),public.catlendar_device_off(text,uuid),public.catlendar_ring_me(text,uuid),public.catlendar_notice(uuid) from public, anon, authenticated;
grant execute on function public.catlendar_plan(text,jsonb),public.catlendar_device(text,uuid,text,text,jsonb),public.catlendar_device_off(text,uuid),public.catlendar_ring_me(text,uuid),public.catlendar_notice(uuid) to anon, authenticated;
commit;
select cron.schedule('catlendar-avisos','*/5 * * * *','select catlendar_private.ring_due()');
select cron.schedule('catlendar-limpieza','20 4 * * *',$$delete from cron.job_run_details where end_time<now()-interval '2 days' and jobid in (select jobid from cron.job where jobname like 'catlendar-%')$$);
notify pgrst, 'reload schema';
select 'Listo: los avisos del minino ya funcionan' as resultado;
