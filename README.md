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
GitHub Pages, rama main y raíz (/), o GitHub Actions si se configura como fuente. La app usa rutas relativas. La publicación del frontend no implica que los registros personales se publiquen.

## Accesos privados

La apertura inicial usa un enlace personal con el fragmento `#acceso=<llave>`. Cada navegador recuerda su rol. El sitio sin enlace ni conexión previa funciona localmente. La primera conexión de edición puede inicializar un espacio vacío con el historial del mismo navegador. Si ya hay datos compartidos, se conservan los locales por separado. Los cambios simultáneos entre editores se detectan mediante revisiones y no se mezclan automáticamente.

Los enlaces conceden acceso al historial y las fotos. Guárdalos en privado y usa navegadores de confianza. La clave pública de src/connect.js identifica el proyecto y las funciones de supabase/schema.sql verifican el permiso individual. Las tablas privadas mantienen RLS y no admiten acceso directo del cliente. Las fotos se guardan aparte del estado JSON. Para revocar un enlace hay que reemplazar su hash en la base de datos.

## Diseño
El planificador propone ocho misiones al día y rota objetivos durante la semana. Se pueden añadir microtareas, editar o pausar metas y adaptar la rutina. Las huellitas se otorgan una vez por misión, no se pierden por descansar. Los indicadores representan acciones registradas, no probabilidades de cumplir metas ni evaluaciones de salud. Las evidencias son voluntarias.

La interfaz saluda a Angie. El repositorio público no contiene fotos del diario ni enlaces privados.

## Mi minino

La casita reúne los cuidados, el vestuario y la tienda. Hay 60 objetos en 10 categorías. El catálogo muestra un paquete cerrado hasta reunir su precio en huellitas. El canje descuenta el saldo y coloca el objeto. Se puede volver a colocar gratis desde Mis objetos.

Cada cuidado sugiere una microtarea personal que requiere confirmación. Al completar una tarea se ofrece adjuntar una foto o una nota. Si se aplaza, la tarea conserva un aviso de evidencia pendiente.


## Cuidados y mensajes diarios

La fecha local elige una de 750 frases originales. Cada cuidado propone una tarea diaria. Solo al confirmarla se reciben las dos huellitas, una vez por fecha y tarea. Los cuatro minijuegos se pueden omitir. El recordatorio de descanso se muestra con la app abierta y la hora se modifica en Rutina.

El jardín cuesta 600 huellitas, el altillo cuesta 1200 y la segunda adopción cuesta 3500. Son canjes consecutivos. Los dos mininos comparten los cuidados diarios. Los objetos de decoración se colocan en la sala.

## Señales, sonidos y música

El minino muestra lo que le falta en el día según la hora: sed, hambre, sueño, pelitos despeinados o manchitas. Cada señal se quita con su cuidado y ninguna descuenta huellitas (`src/needs.js`).

Al tocarlo suena uno de 63 maullidos reales, sin repetir hasta agotar el grupo. El tono cambia con los cuidados completados: pide atención con menos de tres, está juguetón de tres a cinco y feliz, a veces con ronroneo, desde seis. Los créditos están en `src/sounds/CREDITOS.md`. La mayoría de las grabaciones **solo permite usos no comerciales**.

El tocadiscos tiene 22 discos, cinco gratis y el resto por huellitas. La música se genera en el navegador a partir de `src/songs.js`, con piezas originales y obras en dominio público. El disco elegido y el volumen se recuerdan por navegador.

"Mi momento de pausa" es la tarea principal de Mi día. Guarda cada estado de ánimo con su hora y da dos huellitas una vez por fecha.
