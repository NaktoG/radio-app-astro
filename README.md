<div align="center">

# 🎙️ Radio App

### Streaming de radio mundial en tiempo real

**Repositorio:** [github.com/NaktoG/radio-app-astro](https://github.com/NaktoG/radio-app-astro)

[![Astro](https://img.shields.io/badge/Astro-7.0-FF5D01?logo=astro&logoColor=white)](https://astro.build)
[![Preact](https://img.shields.io/badge/Preact-10.25-673AB8?logo=preact&logoColor=white)](https://preactjs.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)](https://radio-app-astro.vercel.app)

</div>

---

## Descripción

**Radio App** es una aplicación web moderna para escuchar miles de emisoras de radio en vivo desde todo el mundo. Construida con un stack tecnológico de vanguardia, ofrece una experiencia de usuario fluida, accesible y responsiva.

Las estaciones se obtienen de la API pública de [Radio Browser](https://www.radio-browser.info/), con proxy server-side para garantizar fiabilidad, caché inteligente y protección contra SSRF.

## Características

| Funcionalidad               | Descripción                                                                                                      |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 🎵 **Reproductor en vivo**  | Streaming de audio con controles de play/pausa, volumen, mute y salto automático entre estaciones                |
| 🔍 **Búsqueda avanzada**    | Filtrar por nombre, país y género/con标签 con resultados en tiempo real                                          |
| ❤️ **Favoritos**            | Guardar estaciones favoritas con persistencia server-side en Supabase y respaldo local durante la sincronización |
| 🔐 **Autenticación**        | Login y registro server-side con cookies `HttpOnly`, bcrypt y Supabase PostgreSQL                                |
| 🌐 **Internacionalización** | Soporte bilingüe español/inglés con detección automática por cookie                                              |
| 🖼️ **Proxy de imágenes**    | Server-side image proxy con protección SSRF y límites de tamaño                                                  |
| 🌙 **Modo oscuro**          | Diseño dark-first nativo (sin toggle)                                                                            |
| 📲 **PWA instalable**       | Manifest, service worker, soporte iOS/Android y fallback offline                                                 |
| 📱 **Responsive**           | Mobile-first con menú hamburger y breakpoints adaptables                                                         |
| ♿ **Accesibilidad**        | WCAG 2.1 AA: targets 44px, focus visible, reduced motion, ARIA                                                   |
| ⚡ **Performance**          | Islands architecture de Astro: JavaScript solo donde se necesita                                                 |
| 🐳 **Docker**               | Multi-stage build (dev/build/prod) con Node 22 Alpine                                                            |
| 🧪 **Testing**              | 19 tests unitarios (Vitest) + 8 tests E2E (Playwright)                                                           |

## Demo

**Demo pública (Vercel Preview):** [luval-radio.vercel.app](https://luval-radio.vercel.app)

El código de esta demo está en la rama `preview/mobile-radio-dial`.

El footer compartido acredita **Diseñado y desarrollado por LuValAi** / **Designed and developed by LuValAi**. Si una emisora falla, aparece un aviso accesible con su nombre y acciones para reintentar, elegir otra o cerrar el aviso. Ver [crédito y errores de reproducción](docs/PLAYBACK_NOTICE_2026-12-07.md).

### Países y cantidad de emisoras

En **Explorar** y **Buscar** se puede elegir entre 249 países y territorios, ordenados por nombre en español o inglés, o seleccionar **Todos los países**. La cantidad se puede cambiar entre **50, 100 y 150** (50 por defecto).

La lista muestra todos los resultados recibidos hasta ese máximo. El país, género y cantidad se conservan al navegar entre secciones; cambiar los filtros no detiene la emisora que está sonando. Algunos países o combinaciones de filtros pueden devolver menos resultados o ninguno. Favoritas mantiene su propia lista y no se limita con estos controles.

Detalles y validación: [Filtros de países y cantidad — 7 de diciembre de 2026](docs/COUNTRY_FILTERS_2026-12-07.md). Configuración del enlace público: [Despliegue en Vercel](docs/VERCEL_DEPLOYMENT.md).

## Stack tecnológico

| Capa            | Tecnología                                                       | Versión                     |
| --------------- | ---------------------------------------------------------------- | --------------------------- |
| Meta-framework  | [Astro](https://astro.build/)                                    | 7.0 (SSR con Node adapter)  |
| UI Framework    | [Preact](https://preactjs.com/)                                  | 10.25 (islands con signals) |
| Estado global   | [@preact/signals](https://github.com/preactjs/signals)           | 2.0                         |
| CSS             | [Tailwind CSS](https://tailwindcss.com/)                         | 4.0 (CSS-first config)      |
| Iconos          | [Lucide Preact](https://lucide.dev/)                             | 0.460                       |
| Tipografía      | [Space Grotesk](https://fonts.google.com/specimen/Space-Grotesk) | @fontsource                 |
| Auth            | [bcryptjs](https://github.com/nicolo-ribaudo/bcryptjs)           | 3.0                         |
| Tests unitarios | [Vitest](https://vitest.dev/)                                    | 2.1                         |
| Tests E2E       | [Playwright](https://playwright.dev/)                            | 1.49                        |
| Linting         | [ESLint](https://eslint.org/)                                    | 9.17                        |
| Formateo        | [Prettier](https://prettier.io/)                                 | 3.4                         |

## Instalación

### Requisitos previos

- [Node.js](https://nodejs.org/) ≥ 22
- [Docker](https://www.docker.com/) (opcional, recomendado)

### Con Docker (recomendado)

```bash
# Clonar el repositorio
git clone https://github.com/NaktoG/radio-app-astro.git
cd radio-app-astro

# Iniciar en modo desarrollo
docker compose up -d

# Ver logs
docker compose logs -f
```

La aplicación estará disponible en `http://localhost:4321`.

### Sin Docker

```bash
# Clonar el repositorio
git clone https://github.com/NaktoG/radio-app-astro.git
cd radio-app-astro

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

## Scripts de desarrollo

| Comando                | Descripción                           |
| ---------------------- | ------------------------------------- |
| `npm run dev`          | Servidor de desarrollo con hot-reload |
| `npm run build`        | Build de producción (SSR)             |
| `npm run preview`      | Previsualizar build de producción     |
| `npm test`             | Ejecutar tests unitarios (Vitest)     |
| `npm run test:watch`   | Tests en modo watch                   |
| `npm run test:ui`      | Interfaz visual de Vitest             |
| `npm run test:e2e`     | Ejecutar tests E2E (Playwright)       |
| `npm run lint`         | Linting con ESLint                    |
| `npm run format`       | Formatear código con Prettier         |
| `npm run format:check` | Verificar formato sin modificar       |

## PWA

La app es instalable como PWA:

- Manifest: `public/manifest.webmanifest`
- Service worker: `public/sw.js`
- Fallback offline: `public/offline.html`
- Iconos: `public/pwa-icon.svg` y `public/maskable-icon.svg`

El service worker cachea navegación y assets estáticos. No cachea `/api/`, proxy de imágenes ni streams de radio para evitar reproducir datos obsoletos o romper radios en vivo.

### Instalación en móvil

- iPhone/Safari: abrir la URL publicada → Compartir → **Agregar a pantalla de inicio**.
- Android/Chrome: abrir la URL → menú del navegador → **Instalar app**.

## Autenticación local

La autenticación productiva usa endpoints server-side de Astro, cookies `HttpOnly` y Supabase PostgreSQL en el plan gratuito.

### Configuración Supabase

1. Crear un proyecto gratis en Supabase.
2. Abrir **SQL Editor** y ejecutar `docs/supabase-setup.sql`.
3. En **Project Settings → API**, copiar:
   - `Project URL` → `SUPABASE_URL`
   - `service_role secret` → `SUPABASE_SERVICE_ROLE_KEY`
4. Agregar esas variables en `.env.local` para desarrollo y en Vercel como Environment Variables.

> `SUPABASE_SERVICE_ROLE_KEY` es secreta. No debe exponerse en el cliente ni subirse al repositorio.

## Estructura del proyecto

```
src/
├── ui/                    # Sistema de diseño (primitivas UI)
│   ├── Button.tsx         # Botón reutilizable
│   ├── Input.tsx          # Campo de entrada
│   ├── Select.tsx         # Selector desplegable
│   ├── Card.tsx           # Tarjeta de contenido
│   ├── Spinner.tsx        # Indicador de carga
│   ├── EmptyState.tsx     # Estado vacío
│   ├── ErrorAlert.tsx     # Alerta de error
│   ├── Image.tsx          # Imagen con proxy y fallback
│   ├── Slider.tsx         # Control deslizante (volumen)
│   ├── Badge.tsx          # Etiqueta/insignia
│   ├── Tooltip.tsx        # Tooltip informativo
│   └── IconButton.tsx     # Botón de solo icono
│
├── components/            # Componentes de funcionalidad
│   ├── Nav.tsx            # Navegación principal (responsive)
│   ├── AudioPlayer.tsx    # Reproductor de audio completo
│   ├── RadioPlayer.tsx    # Orquestación de la página del jugador
│   ├── StationList.tsx    # Lista scrollable de estaciones
│   ├── SearchContainer.tsx# Orquestación de la página de búsqueda
│   ├── SearchForm.tsx     # Formulario de búsqueda
│   ├── Filter.tsx         # Filtros por país y límite
│   └── AuthForm.tsx       # Formulario de login/registro
│
├── stores/                # Estado global (Preact signals)
│   ├── player.ts          # Estado del reproductor
│   └── favorites.ts       # Gestión de favoritos
│
├── lib/                   # Lógica pura, cliente y server helpers
│   ├── api.ts             # Cliente de Radio Browser API
│   ├── auth.ts            # Estado cliente de autenticación
│   ├── countries.ts       # Lista de países
│   ├── image.ts           # Helper de proxy de imágenes
│   ├── storage.ts         # Wrapper de localStorage
│   ├── types.ts           # Definiciones TypeScript
│   ├── useAudio.ts        # Hook de manejo de audio
│   └── server/            # Código server-only
│       ├── auth.ts        # Auth, sesiones y cookies HttpOnly
│       └── supabase.ts    # Cliente Supabase con service role server-side
│
├── i18n/                  # Internacionalización
│   ├── index.ts           # Helper server-side
│   ├── client.ts          # Hook client-side con signals
│   ├── es.json            # Traducciones español
│   └── en.json            # Traducciones inglés
│
├── styles/                # Estilos globales
│   ├── global.css         # Tailwind v4 + tokens @theme
│   └── animations.css     # Keyframes y animaciones
│
├── layouts/
│   └── BaseLayout.astro   # Shell HTML (SEO, nav, footer)
│
├── pages/                 # Rutas Astro + endpoints API
│   ├── index.astro        # Landing page
│   ├── player.astro       # Página del reproductor
│   ├── search.astro       # Página de búsqueda
│   ├── 404.astro          # Página 404 personalizada
│   ├── auth/
│   │   ├── login.astro    # Login
│   │   └── register.astro # Registro
│   ├── legal/
│   │   ├── terms.astro    # Términos y condiciones
│   │   ├── privacy.astro  # Política de privacidad
│   │   └── faq.astro      # Preguntas frecuentes
│   └── api/
│       ├── stations.ts    # Proxy a Radio Browser API
│       ├── favorites.ts   # Favoritos persistentes por sesión autenticada
│       ├── image-proxy.ts # Proxy de imágenes server-side
│       └── auth/          # Login, registro, sesión actual y logout
│
└── middleware.ts           # Middleware de idioma y protección de rutas
```

## Testing

### Tests unitarios (Vitest)

```bash
npm test                    # Ejecutar una vez
npm run test:watch          # Modo observador
npm run test:ui             # Interfaz visual
```

**Cobertura:**

- `src/lib/__tests__/` — Tests de utilidades (image, countries)
- `src/stores/__tests__/` — Tests de estado (player, favorites)

### Tests E2E (Playwright)

```bash
npm run test:e2e
```

**Navegadores:** Chromium, Firefox, iPhone 15 (mobile)

**Specs:**

- `e2e/auth.spec.ts` — Flujos de autenticación
- `e2e/player.spec.ts` — Página del reproductor
- `e2e/search.spec.ts` — Funcionalidad de búsqueda

## Arquitectura y decisiones de diseño

### Islands Architecture

Astro renderiza HTML estático por defecto. Los componentes interactivos (Preact) se hidratan selectivamente como "islands", resultando en bundles mínimos y carga ultrarrápida.

### Estado con Signals

El estado global se gestiona con `@preact/signals`, ofreciendo reactividad granular sin la sobrecarga de un state manager completo. Cada signal se actualiza de forma independiente, optimizando re-renders.

### Proxy server-side

Las peticiones a la API de Radio Browser y las imágenes se proxean a través de endpoints server-side de Astro, proporcionando:

- **Caché** en memoria (60s para estaciones, 24h para imágenes)
- **Failover** automático entre mirrors de la API
- **Protección SSRF** contra hostnames internos/LAN
- **Límites de tamaño** (5MB para imágenes)

### i18n con cookie + signals

La detección de idioma sigue una cadena: cookie `radio_lang` → localStorage → español por defecto. El hook `useI18n()` usa signals para reactividad instantánea.

## Docker

### Desarrollo

```bash
docker compose up -d       # Iniciar
docker compose down        # Detener
docker compose logs -f     # Ver logs
```

### Producción

```bash
docker build --target prod -t radio-app:prod .
docker run -p 4321:4321 radio-app:prod
```

**Características del Dockerfile multi-stage:**

- **base**: Node 22 Alpine
- **dev**: Instalación completa + hot-reload
- **build**: `npm ci` + `astro build` optimizado
- **prod**: Usuario non-root, healthcheck habilitado, solo archivos de producción

## Deploy en Vercel

Este proyecto está configurado para Vercel con `@astrojs/vercel`, `output: 'server'` y Node 22.

### Configuración

| Campo            | Valor                    |
| ---------------- | ------------------------ |
| Framework        | Astro                    |
| Root Directory   | `./`                     |
| Install Command  | `npm ci`                 |
| Build Command    | `npm run build`          |
| Output Directory | dejar vacío / automático |
| Node.js          | `22.x`                   |
| Adapter          | `@astrojs/vercel`        |

### Variables obligatorias

En **Vercel → Project Settings → Environment Variables**, agregar para Production, Preview y Development:

| Variable                    | Valor                             |
| --------------------------- | --------------------------------- |
| `SUPABASE_URL`              | Project URL de Supabase           |
| `SUPABASE_SERVICE_ROLE_KEY` | `service_role secret` de Supabase |

Antes del deploy, ejecutar en Supabase el SQL de `docs/supabase-setup.sql`.

> La key `SUPABASE_SERVICE_ROLE_KEY` solo se usa server-side en endpoints y middleware. No existe código cliente que la exponga.

### Crear proyecto en Vercel

1. Ir a [vercel.com](https://vercel.com/) → **Add New** → **Project**.
2. Conectar con GitHub y seleccionar `NaktoG/radio-app-astro`.
3. Verificar la configuración anterior y agregar las variables obligatorias.
4. Click en **Deploy**.

### Verificar deploy

- Visitar la URL publicada por Vercel.
- El build tarda ~2 minutos en primera ejecución
- Los endpoints API y el proxy de imágenes funcionan out-of-the-box

## Contribución

1. Haz fork del repositorio
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Haz commit de tus cambios (`git commit -m 'feat: agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

### Convenciones

- **Commits**: [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `chore:`, etc.)
- **Código**: ESLint + Prettier (ejecutar `npm run lint` y `npm run format` antes de commitear)
- **Tests**: Añadir tests para nuevas funcionalidades

## Licencia

Este proyecto está bajo la licencia MIT. Ver el archivo [LICENSE](./LICENSE) para detalles.

## Agradecimientos

- [Radio Browser API](https://www.radio-browser.info/) — API gratuita para miles de emisoras de radio mundial
- [Astro](https://astro.build/) — El framework web para sitios centrados en contenido
- [Preact](https://preactjs.com/) — Alternativa ligera a React
- [Tailwind CSS](https://tailwindcss.com/) — Framework CSS utility-first
- [Lucide](https://lucide.dev/) — Iconos SVG hermosos y consistentes

---

<div align="center">

Hecho con ❤️ por [NaktoG](https://github.com/NaktoG)

</div>
