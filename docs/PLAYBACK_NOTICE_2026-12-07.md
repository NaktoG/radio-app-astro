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

`npm run validate`: comprobación Astro/TypeScript y lint sin errores, 108 pruebas Vitest correctas y compilación para Vercel, incluyendo la revisión adicional del cambio de emisora. Persiste una sugerencia previa de estilo async en `favorites.ts`.

Pruebas nuevas: rechazo de reproducción en español e inglés, error de stream mientras se navega, cierre y reaparición tras reintento, retorno a la lista, tiempo de conexión de 15 segundos y rechazo tardío de una emisora anterior que no debe afectar a la nueva.

Los fallos de stream se simulan de forma controlada en estas pruebas. No se afirma que todas las emisoras externas estén disponibles. La tarjeta informa del fallo observado por el navegador; no diagnostica si la causa está en el servidor de la emisora, la red o la compatibilidad del formato.

Crédito y aviso publicados inicialmente en el commit `41ecfb9a9c34535a0f91d90bf6f5f62d8fe51546`, despliegue `dpl_By6hCWjSXEcZoBi91mUyVZCKKJSv` READY. En Brave se comprobaron ambos textos del footer y un fallo real de Radio Nacional Rock 93.7: apareció la tarjeta en español con el nombre y las acciones. Vista móvil 390 × 844 revisada visualmente, con el aviso por encima de la navegación. Los errores en ambos idiomas están cubiertos por pruebas automatizadas; la segunda prueba interactiva en inglés no produjo un resultado verificable por un timeout del control del navegador.

## Revisión adicional: solapamiento entre emisoras

La ruta actual `/player` monta un único `Dial` con un único elemento `<audio>`. `/search` y `/favorites` redirigen a esa misma ruta. El antiguo `useAudio` que construye objetos `Audio` separados sigue en el repositorio como código legado, pero no se monta en las páginas actuales. No se reprodujo una mezcla audible en la versión actual; se refuerza preventivamente la transición.

`useRadioPlayback.ts` detiene la señal anterior, retira su `src` y ejecuta `load()` para cancelar la carga y descartar el audio almacenado antes de asignar la siguiente fuente. Esta secuencia también se aplica a reintentos explícitos. Se conserva un solo reproductor.

- Los intentos obsoletos y sus temporizadores no pueden cambiar el estado del intento actual.
- Un evento de reproducción tardío después de una pausa o timeout vuelve a detener el elemento.
- Una pausa encolada del stream anterior no presenta como pausada una nueva reproducción ya iniciada.
- Al desmontar el componente se pausa y descarga el elemento capturado, aunque Preact ya haya limpiado la referencia.
- Regresiones adicionales: cambios rápidos A → B → C, orden de parada/descarga/arranque, un único elemento audio, liberación al desmontar y bloqueo de reproducción tardía después del timeout.

El alcance es el reproductor de una pestaña. No se añade coordinación entre varias pestañas o aplicaciones abiertas simultáneamente.

La actualización completa se publica sobre el alias existente https://luval-radio.vercel.app/, manteniendo el acceso público. No hay migraciones ni cambios de dependencias o variables de entorno.
