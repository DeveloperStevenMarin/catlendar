-- Solo lectura: muestra qué hay guardado en cada espacio, sin llaves ni textos personales.
-- Pégalo en el SQL Editor de Supabase y pulsa Run. No cambia ni borra nada.
select left(w.id::text,8) as espacio, coalesce(to_jsonb(w)->>'owner','(sin nombre)') as nombre, coalesce(w.state->>'owner','') as nombre_en_la_app,
 w.revision as guardados, w.updated_at as ultimo_cambio,
 coalesce(jsonb_array_length(w.state->'goals'),0) as suenos,
 (select count(*) from jsonb_object_keys(coalesce(w.state->'days','{}'::jsonb))) as dias,
 coalesce(jsonb_typeof(w.state->'pet')='object',false) as tiene_minino,
 (select count(*) from catlendar_private.photos p where p.workspace_id=w.id) as fotos
from catlendar_private.workspaces w order by w.updated_at desc;

-- SOLO si los avances anteriores están en un espacio cuyo enlace se perdió: cambia 00000000 por su código de la columna "espacio",
-- quita los guiones y ejecuta aparte. Crea un enlace nuevo para ese mismo espacio, con todos sus datos; el enlace anterior deja de funcionar.
-- with n as materialized (select encode(extensions.gen_random_bytes(32),'hex') as llave), u as (
--  update catlendar_private.workspaces set editor_hash=extensions.digest((select llave from n),'sha256') where left(id::text,8)='00000000' returning id)
-- select 'https://developerstevenmarin.github.io/catlendar/#angie/'||llave as enlace from u, n;
