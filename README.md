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

Las evidencias se toman con la cámara dentro de la app (`src/camera.js`), sin opción de galería. Con el permiso ya dado, la cámara se abre sola. Primero se guardan en el dispositivo y luego suben. Si una foto falla, el resto del día se guarda igual y la foto se reintenta sola.

Cuando dos dispositivos guardan a la vez, `src/merge.js` une los cambios a partir de la última versión común: conserva tareas, ánimos, notas y evidencias de ambos y cuenta una sola vez las huellitas repetidas. Sin conexión los cambios quedan en el dispositivo y se suben al volver. Si los datos locales se dañan, se aparta una copia (`catlendar:v2:copia-…`) antes de escribir.

Los enlaces conceden acceso al historial y las fotos. Guárdalos en privado y usa navegadores de confianza. La clave pública de src/connect.js identifica el proyecto y las funciones de supabase/schema.sql verifican el permiso individual. Las tablas privadas mantienen RLS y no admiten acceso directo del cliente. Las fotos se guardan aparte del estado JSON. Para revocar un enlace hay que reemplazar su hash en la base de datos.

## Diseño
Cada sueño tiene un camino de etapas con actividades editables (`src/path.js`). Cada persona elige cuántos sueños tiene en foco, y solo esos ponen pasos en su día: uno principal y otro corto, por turnos y según el ritmo elegido. Primero se crea el sueño y después sus etapas, cada una con sus pasos; la tarjeta marca en cuál va (`src/dreams.js`). Las áreas y sus dieciséis colores se cambian en Mis sueños, y un sueño puede tener color propio (`src/areas.js`). La evidencia de un cuidado del minino completa la tarea equivalente de la rutina (`src/linked.js`). Los pasos y rutinas propios se repiten por días de la semana, cada 15 días o una vez al mes (`due` en `src/model.js`). Cada paso tiene una versión de cinco minutos y, tras tres intentos sin hacerse, la app ofrece partirlo. Lograr una etapa da 10 huellitas una vez. Mis sueños abre con el calendario: cada punto es un sueño, vacío si falta, a medias si empezó y lleno al cumplirlo, y al tocar un día se ven sus pasos. También hay un cierre semanal, que también aparece los domingos en Mi día. Una etapa se completa con una foto, que queda en Recuerdos y en «Etapas logradas».

El color del espacio (seis tonos), el tema oscuro y el nombre del saludo se eligen en Ajustes. Se pueden añadir microtareas, editar o pausar metas y adaptar la rutina. Las huellitas se otorgan una vez por misión, no se pierden por descansar. Los indicadores representan acciones registradas, no probabilidades de cumplir metas ni evaluaciones de salud. Las evidencias son voluntarias.

La interfaz saluda a Angie. El repositorio público no contiene fotos del diario ni enlaces privados.

## Aplicación instalable

`manifest.webmanifest` y `sw.js` permiten instalarla y abrirla sin conexión. Al subir de versión hay que cambiar `?v=` en `src/` e `index.html` y `V` en `sw.js`. Ningún dato ni foto de la nube pasa por esa copia. En Android el icono usa el espacio que el navegador recuerda. En iPhone el icono no comparte memoria con Safari, así que la dirección conserva el enlace privado y no se carga el manifiesto: "Agregar a inicio" guarda esa dirección. Si aun así abriera sin espacio, la portada permite pegar el enlace.

## Empezar de nuevo

En Ajustes. Deja los sueños sin avances y borra lo demás de ese espacio (`src/restart.js`). El enlace no cambia, los otros dispositivos adoptan el reinicio y queda una copia en el dispositivo que lo hizo. Las fotos anteriores dejan de verse, pero siguen en la base de datos hasta borrarlas con la consulta de `supabase/revisar.sql`.

## Mi minino

Además de los cinco mininos se puede crear uno propio con nueve partes (`src/design.js`).

La casita reúne los cuidados, el vestuario y la tienda. Hay 60 objetos en 10 categorías. El catálogo muestra un paquete cerrado hasta reunir su precio en huellitas. El canje descuenta el saldo y coloca el objeto. Se puede volver a colocar gratis desde Mis objetos.

Cada cuidado sugiere una microtarea personal que requiere confirmación. Al completar una tarea se ofrece adjuntar una foto o una nota. Si se aplaza, la tarea conserva un aviso de evidencia pendiente.


## Cuidados y mensajes diarios

Hay casi mil frases originales (`src/lines.js` y `src/lines2.js`, siempre se añaden al final). Cada espacio recuerda las últimas 600 leídas y no las repite. Cada cuidado propone una tarea diaria. Solo al confirmarla se reciben las dos huellitas, una vez por fecha y tarea. Los minijuegos se pueden omitir. El recordatorio de descanso se muestra con la app abierta y la hora se modifica en Ajustes.

El jardín cuesta 600 huellitas, el ático cuesta 1200 y la segunda adopción cuesta 3500. Son canjes consecutivos. Los dos mininos comparten los cuidados diarios. Los objetos de decoración se colocan en la sala.

## Señales, sonidos y música

Los cuidados siguen un ritmo humano: agua cada 45 minutos, peinarse cada hora y media, estirarse cada hora, tres comidas, skincare tres veces y un paseo al día. Todo se configura en Ajustes. Cada comida y cada skincare tienen su propia tarea. Acariciar no apura: sirve para respirar o meditar 3, 5 o 10 minutos. De noche solo pide dormir. Los avisos se ven con la app abierta. Cada señal se quita con su cuidado y ninguna descuenta huellitas (`src/needs.js`).

Al tocarlo suena uno de 63 maullidos reales, sin repetir hasta agotar el grupo. El ronroneo también es real: hay tres grabaciones para elegir en Ajustes, suena parejo y descansa por ratos. El tono cambia con los cuidados completados: pide atención con menos de tres, está juguetón de tres a cinco y feliz desde seis. El ronroneo suena solo en los mimos con respiración. Los créditos están en `src/sounds/CREDITOS.md`. La mayoría de las grabaciones **solo permite usos no comerciales**.

El tocadiscos tiene 27 discos, siete gratis y el resto por huellitas. La música se genera en el navegador a partir de `src/songs.js`, con piezas originales y obras en dominio público. El disco elegido y el volumen se recuerdan por navegador.

"Mi momento de pausa" es la tarea principal de Mi día. Guarda cada registro por separado, con su carita, su hora y su recuerdo o gratitud, y da dos huellitas una vez por fecha. Los registros no se pueden borrar uno por uno y tienen su historial en Recuerdos; solo "Empezar de nuevo" los quita.

Si el sonido llega tarde en un celular, Ajustes tiene una prueba que mide cinco formas de sonar y guarda la más rápida en ese dispositivo (`src/soundtest.js`).

## Minijuegos, medallas y recuerdos

Cada cuidado tiene su minijuego en `src/games.js`: mimos con respiración guiada y ronroneo, agua, pescaditos, ovillo, nudos, burbujas, carrera por el parque y luciérnagas. Ninguno se pierde. Al terminar, la app recuerda la tarea personal de ese cuidado. En los mimos, completar las tres respiraciones marca la tarea como hecha.

Las 15 medallas de `src/achievements.js` se calculan con lo registrado y no se pierden. Recuerdos (`src/memories.js`) reúne por día ánimos, notas, tareas con hora, cuidados, hábitos, evidencias, canjes y medallas.

## Icono

El icono y la pantalla de inicio usan la carita del minino adoptado (`src/face.js`). Los seis de la casa tienen sus archivos en `src/pwa/`; el creado a mano se dibuja en el dispositivo y el service worker entrega su manifiesto. En Android, Chrome revisa el icono de una app instalada cerca de una vez al día y pide permiso para cambiarlo. En iPhone hay que quitarla y volver a agregarla.

## Avisos con la app cerrada

`supabase/avisos.sql` se ejecuta en el SQL Editor y se puede repetir al actualizarlo. La app calcula los próximos avisos (`src/notices.js`), los guarda en el espacio y una tarea programada los envía cada minuto e insiste hasta tres veces más si el celular no confirma. Ajustes muestra qué pasó con los últimos. "Probar con la app cerrada" manda uno por ese mismo camino al cabo de uno o dos minutos. Cada celular firma sus propios pases de envío, así que no hay claves secretas en la nube ni en el repositorio. La señal viaja vacía y el service worker pide el texto. El sonido con la app cerrada lo pone el celular; con la app a la vista suena un maullido.
