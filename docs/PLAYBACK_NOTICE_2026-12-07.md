# Crédito del footer y aviso de emisora no disponible

Fecha: 7 de diciembre de 2026. Repositorio `NaktoG/radio-app-astro`, rama `preview/mobile-radio-dial`.

## Crédito solicitado

Se utiliza exactamente la marca **LuValAi**, según la corrección del usuario.

| Idioma | Texto del footer | Aviso de error |
| --- | --- | --- |
| Español | Diseñado y desarrollado por LuValAi | Esta emisora de momento no funciona. |
| Inglés | Designed and developed by LuValAi | This station is currently unavailable. |

`BrandFooter.astro` es compartido por los dos layouts: el cambio se aplica a la portada, el reproductor y las páginas que los usan. Copyright con año dinámico y LuValAi; se conserva el gráfico del logo existente.

## Comportamiento del aviso

- Tarjeta flotante no modal con el nombre de la emisora y el mensaje en el idioma seleccionado.
- Acciones traducidas: Reintentar / Try again, Elegir otra emisora / Choose another station y Cerrar aviso / Dismiss notice.
- Se muestra al fallar `audio.play()`, recibir un error del elemento audio o superar el tiempo de conexión existente de 15 segundos.
- Está fuera del panel del reproductor: permanece visible si el fallo ocurre mientras se navega por Explorar, Buscar o Favoritas.
- No se cambia automáticamente a otra emisora. Elegir otra devuelve a la lista y cierra el aviso; la selección de una emisora sigue siendo una acción del usuario.
- Reintentar comienza un nuevo intento y retira el aviso; si vuelve a fallar, aparece de nuevo. Cerrar solo oculta la tarjeta de ese intento, conservando el estado de error del reproductor.
- Se anuncia con `role="alert"` una sola vez; la indicación complementaria del panel no duplica el anuncio accesible. No se roba el foco ni se oculta automáticamente antes de que pueda leerse.
- En móvil queda por encima de la navegación inferior y respeta las áreas seguras. Nombres largos pueden partirse en varias líneas.

## Archivos

- `src/components/shared/BrandFooter.astro`: crédito bilingüe.
- `src/components/PlaybackNotice.tsx`: presentación y acciones del aviso.
- `src/components/Dial.tsx`: conexión con el estado de reproducción y navegación.
- `src/components/RadioPlayerPanel.tsx`: mensaje complementario coherente.
- `src/styles/dial-yellow.css`: tarjeta adaptable.
- `src/components/__tests__/Dial.test.tsx`: regresiones de errores y recuperación.

## Validación

`npm run validate`: comprobación Astro/TypeScript y lint sin errores, 105 pruebas Vitest correctas y compilación para Vercel. Persiste una sugerencia previa de estilo async en `favorites.ts`.

Pruebas nuevas: rechazo de reproducción en español e inglés, error de stream mientras se navega, cierre y reaparición tras reintento, retorno a la lista, tiempo de conexión de 15 segundos y rechazo tardío de una emisora anterior que no debe afectar a la nueva.

Los fallos de stream se simulan de forma controlada en estas pruebas. No se afirma que todas las emisoras externas estén disponibles. La tarjeta informa del fallo observado por el navegador; no diagnostica si la causa está en el servidor de la emisora, la red o la compatibilidad del formato.

Publicación prevista en el alias público existente https://luval-radio.vercel.app/, manteniendo el acceso sin autorización de Vercel. No hay migraciones ni cambios de dependencias o variables de entorno.
