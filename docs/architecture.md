# Arquitectura y Convención de Nombres

Este documento declara la taxonomía y estándares globales para el proyecto, atendiendo la lista de problemas planteada.

## Convenciones de archivo por feature

- `Feature.page.jsx`   -> entry UI de la pantalla. Componente DA X.
- `Feature.logic.js`  -> hooks/funciones de orquestación (estado, efectos, controladores). Mínima UI.
- `Feature.data.js`   -> selectores/cargas de datos/mock/datasets
- `parts/`            -> piezas internas (presentación). Deben ser fragmentos componibles.
- `hooks/`            -> hooks de la interfaz (no globales).
- `index.js`          -> export público y frontera de módulo.

## Estados de vista (Single source)

- Nivel persistente: `PageMemoryProvider` + `usePageMemory`.
- Nivel contextual: `ViewStateScopeProvider` + `useViewStateScope`.
- NO debe existir otra fuente canónica global comparable en `src/app`.
- Rutas deben usar solo dos patrones oficiales de wrapper: `createScopedPageRoute` para pantallas estándar y `createDynamicScopedPageRoute` para rutas con params, memory, restore state o navegación especializada.

## Repositorios de datos

- `src/shared/repositories/*Repository.js` provee acceso único a datos simulados.
- Vistas/ rutas/ lógica deben consumir:
  - `profileRepository` en lugar de `shared/data/profiles` directamente.
  - `listRepository` en lugar de `shared/data/lists`.
  - `notificationRepository` en lugar de `shared/data/notifications`.
  - `forumRepository` en lugar de imports directos desde `interfaces/Foros/data`.

## Layouts y aside

- Layout 3-columna estándar se encapsula en:
  - `components/layout/AppThreeColumnScreen.jsx`
  - `components/layout/AsideRailScaffold.jsx`
- El aside común deberá contener:
  - búsqueda (`AsideSearch`)
  - `TrendPanel`
  - `FeaturedSourcesPanel`

## Providers histórico

- `src/app/providers.jsx` es el nivel "global".
- Screen providers (p.ej. `SidebarActionsProvider`, `NewsProfileProvider`, `ForumProfileProvider`) se deben instanciar dentro de cada pantalla.
- Feature providers (p.ej. `ExploreSearchProvider`) se usan en sub-lógica dedicada.

## Nomenclatura de carpetas

- `app/` -> enrutamiento, estado global, servicios de página, providers.
- `interfaces/` -> vistas concretas (feature splits).
- `components/` -> UI pura reutilizable.
- `shared/` -> utilidades, data mocks, contextos, estilos y repositorios.
