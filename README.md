# Catlendar 🐾
**Pequeñas patitas, grandes pasos.** Aplicación web estática, con minino personalizable, 13 objetivos y seis áreas, misiones diarias en rotación semanal, recompensas, tienda, reflexiones, evidencias de foto y texto y progreso por fechas. No hay datos personales de usuarios en este repositorio.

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

## Nube privada (configuración de una sola vez)
1. Crear un proyecto de Supabase. Ejecutar supabase/schema.sql en SQL Editor como propietario.
2. Ejecutar por separado la consulta comentada al final del archivo para generar las dos llaves privadas de 256 bits. Guardarlas fuera de GitHub.
3. En Catlendar > Ajustes > Vincular nube, introducir URL HTTPS del proyecto, clave **publishable o anon** (nunca service_role) y llave editor para la persona que registra avances.
4. En el dispositivo del acompañante usar la misma URL y clave pública, pero la llave viewer (solo lectura). No hay cuentas ni formulario de inicio de sesión recurrente. El navegador recuerda la configuración. Las llaves son credenciales privadas: no compartir públicamente ni usar en equipos ajenos.
5. Verificar en dos navegadores que una misión, nota y foto se sincronizan, y que el acompañante no puede escribir.

La base no expone tablas a clientes anónimos; RPC limitadas comprueban el hash de la llave y distinguen editor/lector. Las fotos se almacenan como JPEG comprimido en una tabla privada, no en el repositorio. El modelo actual utiliza una instantánea JSON con límite de 5 MB, fotos separadas, control de revisión y caché local con IndexedDB para fotos. No es cifrado de extremo a extremo. Una llave compartida equivale a autorización de acceso; tratarla como una contraseña. En modo local no hay sincronización y borrar el almacenamiento del navegador elimina registros locales. La app permite recuperar la versión remota si dos dispositivos escriben al mismo tiempo; no mezcla cambios automáticamente. El backend y el acceso de dos dispositivos deben probarse tras crear el proyecto.

## Diseño
El planificador propone ocho misiones al día y rota objetivos durante la semana. Se pueden añadir microtareas, editar o pausar metas y adaptar la rutina. Las huellitas se otorgan una vez por misión, no se pierden por descansar. Los indicadores representan acciones registradas, no probabilidades de cumplir metas ni evaluaciones de salud. Las evidencias son voluntarias.

No se incluyen nombres reales, fotos privadas ni llaves en el código. El historial de versiones de Git sigue siendo público.
