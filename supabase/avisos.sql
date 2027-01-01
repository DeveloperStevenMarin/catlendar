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
  updated_at timestamptz not null default now()
);
create table if not exists catlendar_private.notices (
  workspace_id uuid not null references catlendar_private.workspaces(id) on delete cascade,
  at timestamptz not null,
  title text not null,
  body text not null,
  primary key(workspace_id,at)
);
-- Cada aviso enviado, si salió bien y si el celular confirmó que lo recibió.
create table if not exists catlendar_private.rings (
  id bigint generated always as identity primary key,
  device_id uuid not null references catlendar_private.devices(id) on delete cascade,
  title text not null, body text not null,
  due timestamptz not null, last_at timestamptz, tries integer not null default 0,
  request bigint, status integer, seen_at timestamptz
);
-- El motivo que da el servicio de avisos cuando rechaza un envío.
alter table catlendar_private.rings add column if not exists reason text;
create index if not exists rings_device on catlendar_private.rings(device_id,id desc);
create index if not exists notices_at on catlendar_private.notices(at);
alter table catlendar_private.devices enable row level security;
alter table catlendar_private.notices enable row level security;
alter table catlendar_private.rings enable row level security;
revoke all on catlendar_private.devices,catlendar_private.notices,catlendar_private.rings from public, anon, authenticated;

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
-- El mismo Topic reemplaza en el servicio de avisos a una señal anterior que no se haya entregado.
-- A Apple no se le manda: rechaza 'catlendar' con error 400 (BadWebPushTopic). Allí la etiqueta del aviso evita los repetidos.
create or replace function catlendar_private.push(p_ring bigint)
returns boolean language plpgsql set search_path='' as $$
declare d catlendar_private.devices%rowtype; pass text; e bigint:=extract(epoch from now()); req bigint;
begin
 select x.* into d from catlendar_private.devices x join catlendar_private.rings r on r.device_id=x.id where r.id=p_ring;
 select x->>'t' into pass from jsonb_array_elements(d.passes) x
  where (x->>'e')::bigint between e+60 and e+82800 order by (x->>'e')::bigint desc limit 1;
 if pass is not null then
  req:=net.http_post(url:=d.endpoint,body:=null::jsonb,params:='{}'::jsonb,
   headers:=jsonb_build_object('TTL','3600','Urgency','high','Authorization','vapid t='||pass||', k='||d.public_key)
    ||case when d.endpoint like 'https://web.push.apple.com/%' then '{}'::jsonb else jsonb_build_object('Topic','catlendar') end,timeout_milliseconds:=15000);
 end if;
 update catlendar_private.rings set tries=tries+1,last_at=now(),request=req,reason=null,status=case when pass is null then -1 end where id=p_ring;
 return pass is not null;
end $$;
drop function if exists catlendar_private.ring(uuid,text,text);
create or replace function catlendar_private.ring(p_device uuid,p_title text,p_body text,p_due timestamptz)
returns boolean language plpgsql set search_path='' as $$
declare r bigint;
begin
 insert into catlendar_private.rings(device_id,title,body,due) values(p_device,p_title,p_body,p_due) returning id into r;
 return catlendar_private.push(r);
end $$;

create or replace function catlendar_private.ring_due()
returns void language plpgsql set search_path='' as $$
declare n record;
begin
 update catlendar_private.rings r set status=coalesce(h.status_code,0),reason=case when h.status_code>=300 then substring(h.content from '"reason" *: *"([A-Za-z]{1,40})"') end from net._http_response h where h.id=r.request and r.status is null;
 -- Celulares que quitaron el permiso o borraron la app.
 delete from catlendar_private.devices d using catlendar_private.rings r where r.device_id=d.id and r.status in (404,410) and r.last_at>=d.updated_at;
 for n in with gone as (delete from catlendar_private.notices where at<=now() returning *)
  select distinct on (d.id) d.id,g.title,g.body,g.at from gone g join catlendar_private.devices d on d.workspace_id=g.workspace_id
   where g.at>now()-interval '20 minutes' order by d.id,g.at desc
 loop perform catlendar_private.ring(n.id,n.title,n.body,n.at); end loop;
 -- Si el celular no confirma, se insiste a los 2, 8 y 20 minutos. Solo con el aviso más reciente.
 for n in select r.id from (select distinct on (device_id) * from catlendar_private.rings order by device_id,id desc) r
  where r.seen_at is null and r.tries<4 and r.due>now()-interval '45 minutes'
   and r.last_at<=now()-(case r.tries when 1 then interval '110 seconds' when 2 then interval '6 minutes' else interval '12 minutes' end)
 loop perform catlendar_private.push(n.id); end loop;
 delete from catlendar_private.rings where due<now()-interval '3 days';
end $$;

-- Guarda los próximos avisos de un espacio. Reemplaza los anteriores.
create or replace function public.catlendar_plan(p_token text,p_plan jsonb)
returns integer language plpgsql security definer set search_path='' as $$
declare wid uuid:=catlendar_private.editor(p_token);
begin
 if p_plan is null or jsonb_typeof(p_plan)<>'array' or jsonb_array_length(p_plan)>400 then raise exception 'Avisos inválidos'; end if;
 -- Lo que ya toca se queda: lo manda la próxima vuelta aunque la app se abra justo en ese momento.
 delete from catlendar_private.notices where workspace_id=wid and at>now();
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
 return catlendar_private.ring(p_device,'¡Miau!','Así te avisará tu minino cuando toque un cuidado.',now());
end $$;
-- El celular pregunta qué decir y así confirma que el aviso llegó. Su código es privado y solo él lo conoce.
create or replace function public.catlendar_notice(p_device uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r catlendar_private.rings%rowtype;
begin
 update catlendar_private.rings set seen_at=now() where device_id=p_device and seen_at is null;
 select * into r from catlendar_private.rings where device_id=p_device order by id desc limit 1;
 if not found then return null; end if;
 return jsonb_build_object('title',r.title,'body',r.body);
end $$;
-- Los últimos avisos de este celular, para saber si salieron y si llegaron.
create or replace function public.catlendar_rings(p_token text,p_device uuid)
returns jsonb language sql security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('due',x.due,'body',x.body,'status',x.status,'reason',x.reason,'tries',x.tries,'seen',x.seen_at) order by x.id desc),'[]'::jsonb)
 from (select r.* from catlendar_private.rings r join catlendar_private.devices d on d.id=r.device_id
  where r.device_id=p_device and d.workspace_id=catlendar_private.editor(p_token) order by r.id desc limit 6) x
$$;
revoke all on all functions in schema catlendar_private from public, anon, authenticated;
revoke all on function public.catlendar_plan(text,jsonb),public.catlendar_device(text,uuid,text,text,jsonb),public.catlendar_device_off(text,uuid),public.catlendar_ring_me(text,uuid),public.catlendar_notice(uuid),public.catlendar_rings(text,uuid) from public, anon, authenticated;
grant execute on function public.catlendar_plan(text,jsonb),public.catlendar_device(text,uuid,text,text,jsonb),public.catlendar_device_off(text,uuid),public.catlendar_ring_me(text,uuid),public.catlendar_notice(uuid),public.catlendar_rings(text,uuid) to anon, authenticated;
commit;
select cron.schedule('catlendar-avisos','* * * * *','select catlendar_private.ring_due()');
select cron.schedule('catlendar-limpieza','20 4 * * *',$$delete from cron.job_run_details where end_time<now()-interval '2 days' and jobid in (select jobid from cron.job where jobname like 'catlendar-%')$$);
notify pgrst, 'reload schema';
select 'Listo: los avisos del minino ya salen también hacia iPhone' as resultado;
