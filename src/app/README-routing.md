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
- `navigationEngine.js` centraliza `parse/resolve/build` y el contrato de detalle/section routing.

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

- `npm test -- --watchAll=false src/app/navigation/core/__tests__/routing.contract.test.js src/app/__tests__/routes.integration.test.js src/app/__tests__/routes.test.jsx`


## Plan de migración ejecutado

1. **Fase 1 (shadow):** se introdujo el catálogo canónico (`routeCatalog`) y el `navigationEngine` sin cambio de comportamiento público.
2. **Fase 2 (conexión App Shell):** `App`/`navigationFacade` consumen parse/resolve del engine y los tests de contrato comparan invariantes parse/resolve para evitar drift.
3. **Fase 3 (feed detail router):** apertura/cierre de detalle feed/media queda consolidada en `feedDetailRouter` consumiendo builders del engine.
4. **Fase 4 (retiro legacy):** se eliminaron duplicaciones (`detailRoutes.config` y contratos de test separados), dejando un único bloque de contrato de rutas.

## Checklist de regresión manual por vista

- [ ] **Home:** abrir/cerrar detalle de post y media, restaurar scroll y volver al origen esperado.
- [ ] **Explore:** abrir trend, navegar a detalle de post desde resultados y volver conservando contexto de búsqueda.
- [ ] **TrendDetail:** validar back a `/explorar` y navegación de detalle feed dentro del trend.
- [ ] **Foros:** tabs por URL (`/foros/tab/:tab`), detalle de foro (`/foros/:forumId`) y retorno desde detalle feed.
- [ ] **Historial:** tabs por URL (`/historial/tab/:tab`) y persistencia de tab al recargar.
- [ ] **Listas:** listado `/listas`, detalle `/listas/:listId` y retorno desde detalle feed al estado de lista.
- [ ] **Perfil:** rutas `/:@handle` y `/:@handle/tab/:tab`, fallback de handle inexistente a NotFound.
- [ ] **Notificaciones:** tabs por URL (`/notificaciones/tab/:tab`) y apertura/cierre de detalle feed sin pérdida de contexto.
