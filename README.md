# Catlendar
**Pequeñas patitas, grandes pasos.** Aplicación web estática, con minino personalizable, 13 objetivos y seis áreas, misiones diarias en rotación semanal, recompensas, tienda, reflexiones, evidencias de foto y texto y progreso por fechas. 

## Desarrollo
Node.js 22 recomendado. Sin dependencias externas.
```bash
npm run dev
npm test
npm run build
```
Abre http://localhost:5173. El sitio compilado está en dist/.

## Hosting
GitHub Pages, raíz (/) de la rama elegida en Settings > Pages (hoy `claudev`): subir a esa rama publica. La app usa rutas relativas. La publicación del frontend no implica que los registros personales se publiquen.

## Accesos privados

Hay un espacio por persona y cada uno se abre con su enlace, `#nombre/<llave>`. El navegador lo recuerda. Sin enlace, la página publicada solo muestra una portada; en localhost se puede probar sin nube. Los enlaces anteriores con `#acceso=<llave>` siguen funcionando. Cada espacio guarda su copia local por separado. Si hay avances hechos sin enlace, la app pregunta antes de unirlos.

`supabase/enlaces.sql` crea los espacios que falten y muestra sus enlaces en el SQL Editor. Las llaves nunca se guardan en el repositorio. Los espacios nuevos empiezan sin metas y cada persona crea las suyas en Mis sueños, salvo el de Angie, que recibe sus 13 una sola vez y sin tocar lo que ya exista (`prepare` en `src/path.js`). `supabase/revisar.sql` es de solo lectura y muestra cuánto hay guardado en cada espacio.

Las evidencias se toman con la cámara dentro de la app (`src/camera.js`), sin opción de galería. Primero se guardan en el dispositivo y luego suben. Si una foto falla, el resto del día se guarda igual y la foto se reintenta sola.

Cuando dos dispositivos guardan a la vez, `src/merge.js` une los cambios a partir de la última versión común: conserva tareas, ánimos, notas y evidencias de ambos y cuenta una sola vez las huellitas repetidas. Sin conexión los cambios quedan en el dispositivo y se suben al volver. Si los datos locales se dañan, se aparta una copia (`catlendar:v2:copia-…`) antes de escribir.

Los enlaces conceden acceso al historial y las fotos. Guárdalos en privado y usa navegadores de confianza. La clave pública de src/connect.js identifica el proyecto y las funciones de supabase/schema.sql verifican el permiso individual. Las tablas privadas mantienen RLS y no admiten acceso directo del cliente. Las fotos se guardan aparte del estado JSON. Para revocar un enlace hay que reemplazar su hash en la base de datos.

## Diseño
Cada sueño tiene un camino de etapas con actividades editables (`src/path.js`). Hasta tres sueños están en foco: hay un paso principal al día y los demás se turnan con pasos cortos, según el ritmo elegido. Cada paso tiene una versión de cinco minutos y, tras tres intentos sin hacerse, la app ofrece partirlo. Lograr una etapa da 10 huellitas una vez. Mis sueños incluye un calendario de avances por color y un cierre semanal, que también aparece los domingos en Mi día.

El color del espacio (seis tonos), el tema oscuro y el nombre del saludo se eligen en Ajustes. Se pueden añadir microtareas, editar o pausar metas y adaptar la rutina. Las huellitas se otorgan una vez por misión, no se pierden por descansar. Los indicadores representan acciones registradas, no probabilidades de cumplir metas ni evaluaciones de salud. Las evidencias son voluntarias.

La interfaz saluda a Angie. El repositorio público no contiene fotos del diario ni enlaces privados.

## Mi minino

La casita reúne los cuidados, el vestuario y la tienda. Hay 60 objetos en 10 categorías. El catálogo muestra un paquete cerrado hasta reunir su precio en huellitas. El canje descuenta el saldo y coloca el objeto. Se puede volver a colocar gratis desde Mis objetos.

Cada cuidado sugiere una microtarea personal que requiere confirmación. Al completar una tarea se ofrece adjuntar una foto o una nota. Si se aplaza, la tarea conserva un aviso de evidencia pendiente.


## Cuidados y mensajes diarios

La fecha local elige una de 750 frases originales. Cada cuidado propone una tarea diaria. Solo al confirmarla se reciben las dos huellitas, una vez por fecha y tarea. Los minijuegos se pueden omitir. El recordatorio de descanso se muestra con la app abierta y la hora se modifica en Ajustes.

El jardín cuesta 600 huellitas, el altillo cuesta 1200 y la segunda adopción cuesta 3500. Son canjes consecutivos. Los dos mininos comparten los cuidados diarios. Los objetos de decoración se colocan en la sala.

## Señales, sonidos y música

Los cuidados se gastan con el tiempo y se repiten: mimos cada 30 minutos, agua 45, juego 60, comida 90, cepillo 120, paseo 150 y baño 180. Dormir es una vez por noche. El ritmo se cambia en Ajustes. Las huellitas de cada tarea personal siguen siendo una vez por día. El minino muestra lo que le falta: sed, hambre, sueño, pelitos despeinados o manchitas. Cada señal se quita con su cuidado y ninguna descuenta huellitas (`src/needs.js`).

Al tocarlo suena uno de 63 maullidos reales, sin repetir hasta agotar el grupo. El tono cambia con los cuidados completados: pide atención con menos de tres, está juguetón de tres a cinco y feliz, a veces con ronroneo, desde seis. Los créditos están en `src/sounds/CREDITOS.md`. La mayoría de las grabaciones **solo permite usos no comerciales**.

El tocadiscos tiene 22 discos, cinco gratis y el resto por huellitas. La música se genera en el navegador a partir de `src/songs.js`, con piezas originales y obras en dominio público. El disco elegido y el volumen se recuerdan por navegador.

"Mi momento de pausa" es la tarea principal de Mi día. Guarda cada estado de ánimo con su hora y da dos huellitas una vez por fecha.

## Minijuegos, medallas y recuerdos

Cada cuidado tiene su minijuego en `src/games.js`: mimos con respiración guiada y ronroneo, agua, pescaditos, ovillo, nudos, burbujas, carrera por el parque y luciérnagas. Ninguno se pierde. Al terminar, la app recuerda la tarea personal de ese cuidado. En los mimos, completar las tres respiraciones marca la tarea como hecha.

Las 15 medallas de `src/achievements.js` se calculan con lo registrado y no se pierden. Recuerdos (`src/memories.js`) reúne por día ánimos, notas, tareas con hora, cuidados, hábitos, evidencias, canjes y medallas.
