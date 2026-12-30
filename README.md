# Catlendar 🐾
**Pequeñas patitas, grandes pasos.**

Rutina diaria de microtareas para metas a largo plazo, con un minino que se adopta, se nombra y crece cuando la persona se cuida. Interfaz en español, adaptable a celular y con tema claro u oscuro. Sin dependencias.

## Cómo funciona

- **Mi día:** una microtarea por meta, agrupadas en mañana, tarde y noche. Cada una tiene una versión mini para los días difíciles. Completarlas alimenta, mima o divierte al minino.
- **Evidencias:** foto o nota en cualquier microtarea.
- **Metas:** avance, álbum de evidencias y edición de las microtareas. Con siete, hay una por día de la semana.
- **Historial:** calendario con lo hecho, evidencias, ánimo y diario de cada día.
- El minino nunca enferma ni se enoja: no hay castigos por descansar.

## Desarrollo

Requiere Node.js 18 o superior.

```bash
npm run dev     # http://localhost:5173
npm test
npm run build   # genera dist/
```

## Guardado en la nube

La app usa [Supabase](https://supabase.com). Sin configurarla, guarda solo en el dispositivo.

1. Crea un proyecto y, en **Authentication > Users**, la cuenta de quien usará la app.
2. Desactiva el registro de cuentas nuevas en la configuración de Authentication.
3. Ejecuta `supabase/schema.sql` en **SQL Editor**.
4. Pon la URL y la clave **publishable** en `src/config.js`. Nunca uses ahí una clave `secret` o `service_role`.

Cada cambio se guarda primero en el dispositivo y luego en la nube; sin conexión, espera. Si dos dispositivos cambian el mismo día, se combinan. Las reglas de la base limitan cada cuenta a sus propios datos y fotos, y la app no puede borrar días del historial.

## Privacidad

Este repositorio y su página son públicos. Las metas personales no deben subirse: viven en la cuenta privada, y la carpeta `private/` está excluida de Git. En `localhost`, la app toma la rutina inicial de `private/plan.json` si existe.

## Código

- `src/state.js`: datos, cálculos, combinación de cambios y migración desde la versión 1.
- `src/store.js`, `src/cloud.js`, `src/photos.js`: guardado local, nube y fotos.
- `src/cat.js`: dibujos. `src/app.js`: interfaz. `src/plan.js`: rutina genérica inicial.

## Despliegue

Cada cambio en `main` se prueba y publica en GitHub Pages.
