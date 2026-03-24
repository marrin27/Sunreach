# `src/app` structure

Este módulo centraliza el arranque de la aplicación y su infraestructura de enrutado.

## Convenciones

- **Nombres explícitos** para archivos de entrada:
  - `AppRouter.jsx`: árbol de rutas principal.
  - `AppProviders.jsx`: composición global de providers.
- **Tests fuera del código productivo** en `src/app/__tests__/...`.
- **Una sola fuente de verdad de navegación** dentro de `routes/`:
  - `routePaths.js`: contrato de paths.
  - `routeGuards.jsx`: guards de autenticación.
  - `navigationRegistry.js`: mapeo sidebar/path.
  - `feedRouteHelpers.js` y `viewRouteHelpers.js`: helpers de construcción/parseo.
  - `useNavigateTo.js` y `openFeedEntity.js`: navegación imperativa reutilizable.

## Mapa rápido

- `AppRouter.jsx`
- `AppProviders.jsx`
- `layouts/`
- `pages/`
- `routes/`
- `state/`
- `features/`
- `__tests__/`
