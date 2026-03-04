# Routing bootstrap (`src/app`)

## Flujo de arranque (bootstrap)

1. `src/index.js` monta `Providers -> BrowserRouter -> AppRoutes`.
2. `Providers` (`src/app/providers.jsx`) contiene únicamente providers transversales/globales.
3. `AppRoutes` (`src/app/App.jsx` + `src/app/routes.jsx`) resuelve autenticación, estado de navegación y árbol de rutas.

## Providers globales

`src/app/providers.jsx` agrega providers compartidos para toda la app:

- `UserListsProvider`
- `FeedbackProvider`
- `ViewStateProvider`
- `MediaPlaybackProvider`

No contiene lógica de navegación ni definición de rutas.

## Árbol de rutas

`src/app/routes.jsx` centraliza todas las rutas con `useRoutes` y genera las rutas hijas desde `APP_ROUTES`:

- Redirección raíz: `/ -> /home`
- Sección shell con rutas hijas:
  - `/home`
  - `/explorar`
  - `/explorar/trend/:trendId`
  - `/foros`
  - `/foros/:forumId`
  - `/siguiendo`
  - `/historial`
  - `/notificaciones`
  - `/listas`
  - `/listas/:listId`
  - `/perfil/:handle`
  - `/perfil/:handle/:tab`
  - `/post/:postId`
  - `/opinion/:opinionId`
- Fallback global: `* -> NotFoundPage` (con enlace de retorno a `/home`)

## Fuente única de verdad

La fuente única de verdad para rutas de la app es `src/app/navigation/routes.config.js` mediante `APP_ROUTES`.

- `routes.jsx` construye las rutas hijas del `AppShell` iterando `APP_ROUTES` (`createAppShellChildRoutes`).
- `sectionRouteAdapter.js` también consume `APP_ROUTES` para resolver `path -> sectionId`.
- `SECTION_PATHS` se mantiene para navegación por sección (sidebar y redirección raíz), pero sus paths base deben existir también en `APP_ROUTES` (`isSectionRoot: true`).

## AppShell y composición persistente

`src/app/AppShell.jsx` concentra la composición persistente:

- `ProfileNavigationProvider`
- `AppShellProvider`
- `PostInteractionProvider`
- `Outlet` para render de la ruta activa
- Host del compositor global (`HomePage` con `renderOnlyComposer`) para no duplicar esa lógica en cada interfaz

De esta forma, las páginas viven en `routes.jsx` y la composición compartida vive en el shell.

## Helpers de navegación

`src/app/navigation/` mantiene los helpers usados por `App.jsx`:

- `sectionRouteAdapter.js`: normalización de paths y mapeo sección <-> ruta.
- `destinationAdapter.js`: conversión de destinos de sidebar a secciones internas.
- `detailRoutes.config.js`: builders para rutas de detalle (`post`, `opinion`).
- `useAppNavigationController.js`: lógica de navegación entre secciones y búsqueda.
- `useComposerReturnController.js`: contexto de retorno del compositor y restauración de estado.
