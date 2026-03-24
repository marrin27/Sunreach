# `src/app` structure

Este módulo centraliza el arranque de la aplicación y su infraestructura de rutas.

## Convenciones

- **Nombres explícitos** para archivos de entrada:
  - `AppRouter.jsx`: árbol de rutas principal.
  - `AppProviders.jsx`: composición global de providers.
- **Tests fuera del código productivo** en `src/app/__tests__/...` para reducir ruido al navegar.
- **Una sola fuente de verdad** para rutas y navegación:
  - `routes/`: contratos de paths, guards y helpers de rutas.
  - `navigation/`: helpers de navegación imperativa reutilizables.

## Mapa rápido

- `AppRouter.jsx`
- `AppProviders.jsx`
- `layouts/`
- `pages/`
- `routes/`
- `navigation/`
- `state/`
- `features/`
- `__tests__/`
