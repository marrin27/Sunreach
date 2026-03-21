# shared/repositories

Esta carpeta define la **frontera de acceso a datos** que consume el frontend.

## Capas vigentes
- `shared/domain/**`: datos canónicos del backend simulado. Aquí viven datasets, catálogos y estructuras base del dominio; no helpers de hidratación ni normalizadores.
- `shared/repositories/**`: capa de acceso, composición y funcionalidad derivada. La UI, hooks, contextos y lógica transversal leen/escriben aquí, no contra `shared/domain` directamente.
- `shared/fixtures/**` o `shared/api/mocks/**`: reservado para fixtures puramente auxiliares o mocks marginales de infraestructura. Si un dataset pasa a ser fuente principal del dominio, debe salir de aquí.
- `interfaces/**/feature-data/**` y `components/**/feature-data.js`: datos, selectores, adapters o configuración estrictamente locales a una pantalla o componente.

## Regla aplicada en esta reestructuración
`posts.mock.js` dejó de tratarse como mock de infraestructura y pasó a `shared/domain/feed/posts.js`, porque hoy alimenta repositorios transversales y participa en el modelo principal del feed.

## Objetivo
Separar con claridad:
- dominio canónico de datos,
- composición y funcionalidad en repositorios,
- fixtures auxiliares,
- y datos específicos de feature.

Cuando exista backend real, cambiaremos la implementación dentro de `shared/repositories` sin rehacer imports en las vistas.
