# Catlendar 🐾
**Pequeñas patitas, grandes pasos.**

MVP de calendario, hábitos, motivación y diario personal. Mascota: Milo. Interfaz responsive, tema claro/oscuro y textos en español. Sin dependencias ni servicios externos; el estado se guarda en `localStorage` y puede exportarse/importarse en JSON.

## Desarrollo

Requiere Node.js 18+.

```bash
npm run dev
npm test
npm run build
```

Abrir `http://localhost:5173`. El build estático se genera en `dist/`. No requiere instalar paquetes. El servidor de desarrollo escucha solo en localhost.

## GitHub y despliegues

Crear un repositorio privado `catlendar` en GitHub. Desde esta carpeta:

```bash
git init -b main
git add .
git commit -m "feat: initial Catlendar MVP"
git remote add origin https://github.com/TU_USUARIO/catlendar.git
git push -u origin main
```

Para un Site que admita aplicaciones estáticas: comando de build `npm run build`, carpeta de salida `dist`, Node 18+. La integración exacta depende del proveedor y permisos del Site. Para actualizaciones, mantener el mismo Site y desplegar un commit identificado de `main`; verificar build, datos y acceso privado antes de publicar. No hay despliegue automático configurado.

## Arquitectura

- `index.html`: estructura semántica.
- `src/app.js`: interacciones, renderizado, persistencia.
- `src/state.js`: modelo de datos versionado, validación y cálculos independientes.
- `src/styles.css`: tokens de tema y diseño adaptable.
- `src/cat.svg`: mascota vectorial original.
- `tests/`: pruebas unitarias de calendario, progreso y copias.
- `scripts/`: servidor de desarrollo y compilación estática.

## Alcance y límites

El almacenamiento es local a un navegador y origen. No incluye cuentas, sincronización, cifrado propio, notificaciones, ni base de datos remota. Eliminar datos del navegador o cambiar de dominio puede perder el acceso a los registros; exportar una copia antes de migraciones. Las huellitas representan tareas completadas y hábitos marcados, no una puntuación de salud ni de valor personal. Eliminar tareas resta sus huellitas; eliminar hábitos mantiene sus registros históricos. La fecha inicial se toma al cargar la página.

## Evolución propuesta

- React + TypeScript, componentes y pruebas de integración, si el equipo lo prefiere.
- PWA instalable, notificaciones optativas y accesibles.
- Cuentas privadas y sincronización con API/DB; migración explícita desde JSON local.
- Mascotas desbloqueables, personalización, vistas semanales y estadísticas de hábitos sin castigos.
