-- Crea los espacios que falten y muestra sus enlaces privados.
-- Pégalo completo en el SQL Editor de Supabase (con schema.sql ya instalado) y pulsa Run.
-- Las llaves se generan en ese momento y solo aparecen en el resultado: guarda los enlaces y nunca los subas al repositorio.
-- Se puede ejecutar otra vez: no toca los espacios que ya existen ni cambia sus enlaces.
begin;
alter table catlendar_private.workspaces add column if not exists owner text;
create unique index if not exists workspaces_owner on catlendar_private.workspaces (lower(owner));
-- El único espacio que existía antes de tener nombres es el de Angie.
update catlendar_private.workspaces set owner='Angie'
where owner is null and (select count(*) from catlendar_private.workspaces)=1;
drop table if exists pg_temp.enlaces;
create temp table enlaces on commit preserve rows as
select p.nombre, encode(extensions.gen_random_bytes(32),'hex') as llave, encode(extensions.gen_random_bytes(32),'hex') as lectura,
 exists(select 1 from catlendar_private.workspaces w where lower(w.owner)=lower(p.nombre)) as existe
from (values ('Steven'),('Nia'),('Angie')) as p(nombre);
insert into catlendar_private.workspaces(owner,editor_hash,viewer_hash)
select nombre,extensions.digest(llave,'sha256'),extensions.digest(lectura,'sha256') from enlaces where not existe;
commit;
select nombre, case when existe then 'Ya existe: su enlace anterior sigue funcionando'
 else 'https://developerstevenmarin.github.io/catlendar/#'||lower(nombre)||'/'||llave end as enlace
from enlaces
union all select 'Atención','Hay '||count(*)||' espacios sin nombre: revisa de quién son antes de repartir enlaces' from catlendar_private.workspaces where owner is null having count(*)>0
order by nombre;

-- SOLO si se perdió un enlace: quita los guiones, cambia el nombre y ejecuta aparte. El enlace anterior deja de funcionar.
-- with n as materialized (select encode(extensions.gen_random_bytes(32),'hex') as llave), u as (
--  update catlendar_private.workspaces set editor_hash=extensions.digest((select llave from n),'sha256') where owner='Angie' returning owner)
-- select 'https://developerstevenmarin.github.io/catlendar/#'||lower(owner)||'/'||llave as enlace from u, n;
