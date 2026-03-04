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

`src/app/routes.jsx` centraliza todas las rutas con `useRoutes`:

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
- Fallback global: `* -> /home`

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

## Roadmap de migración por fases

### Fase 1 — Consolidar rutas base en router declarativo

Objetivo:
- Mantener todas las rutas base en una única definición declarativa (`routes.jsx`) sin cambiar la lógica interna de cada interfaz.

Checklist manual:
- [ ] Deep-link directo a `/home`, `/explorar`, `/foros`, `/siguiendo`, `/historial`, `/notificaciones`, `/listas`, `/perfil/:handle`.
- [ ] Refresco de navegador en cada ruta base conserva la vista esperada.
- [ ] Back/forward entre rutas base conserva sección activa.
- [ ] Navegación desde sidebar y desde CTAs internos llega a la ruta correcta.

### Fase 2 — Habilitar detalles mock por URL (`post/opinion/forum/list/trend`)

Objetivo:
- Soportar apertura directa por URL para detalles mock:
  - `/post/:postId`
  - `/opinion/:opinionId`
  - `/foros/:forumId`
  - `/listas/:listId`
  - `/explorar/trend/:trendId`

Checklist manual:
- [ ] Deep-link directo a cada tipo de detalle abre la interfaz correcta.
- [ ] Refresco de navegador mantiene el detalle abierto.
- [ ] Back/forward vuelve al estado anterior sin romper la sección.
- [ ] Navegación desde sidebar y CTAs internos actualiza URL de detalle correctamente.

### Fase 3 — Conectar retorno contextual a route-state formal

Objetivo:
- Alinear los flujos de retorno (`back`, cierre de detalle, cierre de composer) con el estado de ruta y su origen.

Checklist manual:
- [ ] Deep-link directo + acción `back` retorna a la sección fallback esperada.
- [ ] Refresco en detalle/composer no rompe la navegación de retorno.
- [ ] Back/forward conserva contexto de origen en búsquedas y composer.
- [ ] Navegación desde sidebar y CTAs internos respeta limpieza de contexto de retorno al cambiar de sección.

### Fase 4 — Limpiar adapters temporales y ramas legacy

Objetivo:
- Eliminar duplicaciones y adapters transitorios (por ejemplo, mapeos de sección/ruta duplicados), dejando una sola fuente de verdad.

Checklist manual:
- [ ] Deep-link directo sigue funcionando tras la limpieza.
- [ ] Refresco de navegador no depende de ramas legacy.
- [ ] Back/forward no cambia comportamiento frente a fases previas.
- [ ] Navegación desde sidebar y CTAs internos usa únicamente los adapters finales.
