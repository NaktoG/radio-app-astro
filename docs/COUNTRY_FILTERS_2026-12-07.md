# Países y cantidad de emisoras — 7 de diciembre de 2026

## Problema y comportamiento resultante

El rediseño había reducido el selector a siete países, fijaba 36 resultados en Explorar y 50 en Buscar, y recortaba la lista de Explorar a cinco filas. Se recupera el control de cantidad y se amplía la cobertura geográfica.

- 249 países y territorios ISO 3166-1 alpha-2, más «Todos los países».
- Nombres y orden alfabético según el idioma de la app (español/inglés).
- Lista disponible sin una petición adicional al directorio; no se depende de que el servicio responda para mostrar los países.
- Selector de 50, 100 y 150 emisoras en Explorar y Buscar; valor inicial 50.
- La cantidad elegida se envía al servidor junto con país, género y texto de búsqueda. «Todos los países» omite el parámetro `countrycode`.
- Explorar muestra todas las filas recibidas, sin el recorte de cinco. El carrusel de descubrimiento sigue siendo una selección de seis emisoras.
- Contador con resultados encontrados y máximo solicitado. Un país puede tener menos emisoras disponibles; no se inventan resultados para completar la cantidad.
- Los filtros se mantienen al navegar entre secciones durante la sesión de la página. No se añade persistencia tras recargar.
- Cambiar los filtros conserva el audio y la emisora actual. Favoritas mantiene su propia consulta por UUID, sin filtrar por país ni recortar por cantidad.
- Controles adaptables: país ocupa una fila completa en móvil; género y cantidad se distribuyen debajo. Campos de 44 px de alto y texto de 16 px.

## Implementación

- `src/lib/countries.ts`: lista compartida y nombres localizados; también amplía los selectores anteriores.
- `src/components/Filter.tsx`: elimina la lista parcial duplicada.
- `src/components/Dial.tsx`: selectores, contador y filas completas.
- `src/hooks/useStationDirectory.ts`: incluye el límite en las consultas y dependencias.
- `src/lib/api.ts`: búsqueda con límite configurable, conservando el valor predeterminado para llamadas anteriores.
- `src/styles/dial-yellow.css`: distribución adaptable de los tres controles.
- No se modifican la base de datos, variables de entorno ni dependencias. Se conserva el máximo de 150 resultados del endpoint y la separación de caché por consulta completa.

## Validación local

`npm run validate` correcto: Astro/TypeScript sin errores, lint sin errores, 100 pruebas Vitest correctas y compilación Vercel completada. Se mantiene una sugerencia previa de estilo async en `favorites.ts`.

Regresiones cubiertas: cantidades 50/100/150 visibles sin recorte; países antes ausentes; selección global; filtros combinados en Buscar; conservación al navegar; continuidad del único audio; lista vacía; nombres en inglés; parámetros HTTP y separación de caché por límite.

Se incorpora `tests/e2e/country-filters.spec.ts` para escritorio/móvil. El intento local con Brave no pudo ejecutarse: el entorno denegó el socket del servidor (`listen EPERM`). No se presenta como una prueba E2E superada. La prueba usa datos de directorio controlados y el acceso de diagnóstico limitado a loopback en desarrollo.

## Publicación y comprobación real

Destino: proyecto Vercel `radio-app-astro`, rama `preview/mobile-radio-dial`, alias público https://luval-radio.vercel.app/.

Pendiente al crear este commit: comprobar el nuevo despliegue READY, la asignación del alias y la interfaz desde Brave. Conservar la excepción pública de ese alias para que no vuelva a pedir permiso de Vercel.

## Límites

La lista incluye territorios sin emisoras registradas o activas. La disponibilidad de cada stream depende de su operador. El máximo de 150 limita la consulta, no representa el total de emisoras de un país. No se añade paginación ni se ha probado un iPhone físico.
