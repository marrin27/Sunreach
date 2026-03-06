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
  - `/@:handle`
  - `/@:handle/tab/:tab`
  - `/post/:postId`
  - `/opinion/:opinionId`
- Fallback global: `* -> NotFoundPage` (con enlace de retorno a `/home`)

## Fuente única de verdad

La fuente única de verdad para rutas es `src/app/navigation/config/routeRegistry.js` (`ROUTE_REGISTRY`).

- `routes.jsx` construye las rutas hijas del `AppShell` iterando `APP_ROUTES`.
- `sectionRouteAdapter.js` resuelve `path -> sectionId` respetando prioridad de matching.
- `detailRoutes.config.js` parsea rutas de recurso/tab con fallback controlado.

## Rutas canónicas

| Tipo | Ruta canónica |
|---|---|
| Home | `/home` |
| Explorar | `/explorar` |
| Trend detail | `/explorar/trend/:trendId` |
| Foros | `/foros` |
| Foros tab | `/foros/tab/:tab` |
| Foro detail | `/foros/:forumId` |
| Historial | `/historial` |
| Historial tab | `/historial/tab/:tab` |
| Notificaciones | `/notificaciones` |
| Notificaciones tab | `/notificaciones/tab/:tab` |
| Siguiendo | `/siguiendo` |
| Listas | `/listas` |
| Lista detail | `/listas/:listId` |
| Post detail | `/post/:postId` |
| Opinión detail | `/opinion/:opinionId` |
| News detail | `/news/:newsId` |
| Perfil | `/@:handle` |
| Perfil tab | `/@:handle/tab/:tab` |

## Reglas de precedencia (matching hierarchy)

1. **Rutas específicas de recurso/tab primero** (`/post`, `/opinion`, `/news`, `/foros/tab`, `/historial/tab`, `/notificaciones/tab`, `/explorar/trend`, etc.).
2. **Rutas dinámicas de sección después** (`/foros/:forumId`, `/listas/:listId`).
3. **Rutas de perfil al final** (`/@:handle`, `/@:handle/tab/:tab`).

Esto evita colisiones como:

- `/post/...` capturado por perfil.
- `/foros/tab/...` capturado por `/foros/:forumId`.

## Prefijos reservados

Se reservan prefijos de recursos/sección para evitar captura por perfil dinámico:

- `/post`
- `/opinion`
- `/news`
- `/foros`
- `/listas`
- `/historial`
- `/notificaciones`
- `/explorar`
- `/home`
- `/siguiendo`
- `/login`

La ruta de perfil usa prefijo obligatorio `@` (`/@:handle`) y solo se considera válida en parser si el handle existe en `profiles.js`.

## Compatibilidad legacy

Se mantiene compatibilidad con rutas antiguas:

- `/perfil/:handle`
- `/perfil/:handle/:tab`

Estas rutas redirigen a formato canónico (`/@:handle` o `/@:handle/tab/:tab`). Además, el parser conserva fallback controlado para `PROFILE_LEGACY`.

## Tests recomendados

- `npm test -- --watchAll=false src/app/navigation/__tests__/detailRoutes.config.test.js src/app/navigation/__tests__/sectionRouteAdapter.test.js src/app/__tests__/routes.test.jsx`
