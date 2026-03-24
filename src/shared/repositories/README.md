# shared/repositories

Esta carpeta define la **frontera de acceso a datos** que consume el frontend.

## Capas vigentes
- `shared/domain/**`: datos canónicos del backend simulado. Aquí viven datasets, catálogos y estructuras base del dominio; sin selectores, normalizadores ni hidratación.
- `shared/repositories/**`: capa de acceso, composición y funcionalidad derivada. La UI, hooks, contextos y lógica transversal leen/escriben aquí, no contra `shared/domain` directamente.
- `shared/fixtures/**` o `shared/api/mocks/**`: reservado para fixtures puramente auxiliares o mocks marginales de infraestructura. Si un dataset pasa a ser fuente principal del dominio, debe salir de aquí.
- `interfaces/**/feature-data/**` y `components/**/feature-data.js`: configuración de UX/presentación estrictamente local y no canónica (tabs locales, labels, orden visual, toggles de UI).
- **No usar feature-data como semi-fuente de entidades globales**. Si el dato representa perfiles, posts, listas o notificaciones, debe vivir en `shared/domain/**` y exponerse vía `shared/repositories/**`.

## Regla aplicada en esta reestructuración
Los módulos grandes del dominio (`profiles`, `feed/opinions`, `feed/posts`) conservan únicamente sus datasets canónicos, mientras que la hidratación, normalización, selectores y ensamblado viven en `shared/repositories/**`.

## Objetivo
Separar con claridad:
- dominio canónico de datos,
- composición y funcionalidad en repositorios,
- fixtures auxiliares,
- y datos específicos de feature.

Cuando exista backend real, cambiaremos la implementación dentro de `shared/repositories` sin rehacer imports en las vistas.
