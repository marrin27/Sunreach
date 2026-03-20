# shared/repositories

Esta carpeta define la **frontera de acceso a datos** que consume el frontend.

## Capas vigentes
- `shared/domain/**`: dominio canónico del backend simulado. Aquí viven entidades, blueprints, normalización, hidratación y datasets que ya forman parte del modelo principal de la app.
- `shared/repositories/**`: capa de acceso y composición. La UI, hooks, contextos y lógica transversal leen/escriben aquí, no contra `shared/domain` directamente.
- `shared/fixtures/**` o `shared/api/mocks/**`: reservado para fixtures puramente auxiliares o mocks marginales de infraestructura. Si un dataset pasa a ser fuente principal del dominio, debe salir de aquí.
- `interfaces/**/feature-data/**`: selectores, adapters, configuración y ensamblado específico de cada pantalla. No deben exponer acceso compartido de dominio ni convertirse en API global.

## Regla aplicada en esta reestructuración
`posts.mock.js` dejó de tratarse como mock de infraestructura y pasó a `shared/domain/feed/posts.js`, porque hoy alimenta repositorios transversales y participa en el modelo principal del feed.

## Objetivo
Separar con claridad:
- dominio canónico,
- composición vía repositorios,
- fixtures auxiliares,
- y datos específicos de feature.

Cuando exista backend real, cambiaremos la implementación dentro de `shared/repositories` sin rehacer imports en las vistas.
