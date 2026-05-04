# shared/repositories

Esta carpeta define la frontera de acceso a datos que consume el frontend.

## Capas Vigentes

- `shared/domain/**`: datos canonicos del backend simulado. Aqui viven datasets, catalogos y estructuras base del dominio; sin selectores, normalizadores ni hidratacion.
- `shared/repositories/**`: capa de acceso, composicion y funcionalidad derivada. La UI, hooks, contextos y logica transversal leen/escriben aqui, no contra `shared/domain` directamente.
- `shared/fixtures/**` o `shared/api/mocks/**`: reservado para fixtures puramente auxiliares o mocks marginales de infraestructura. Si un dataset pasa a ser fuente principal del dominio, debe salir de aqui.
- `interfaces/**/feature-data/**` y configuracion local de componentes: UX/presentacion estrictamente local y no canonica (tabs locales, labels, orden visual, toggles de UI).
- No usar `feature-data` como semi-fuente de entidades globales. Si el dato representa perfiles, news, listas o notificaciones, debe vivir en `shared/domain/**` y exponerse via `shared/repositories/**`.

## Regla Aplicada

Los modulos grandes del dominio (`profiles`, `feed/opinions`, `feed/news`) conservan unicamente sus datasets canonicos, mientras que la hidratacion, normalizacion, selectores y ensamblado viven en `shared/repositories/**`.

## Objetivo

Separar con claridad dominio canonico de datos, composicion y funcionalidad en repositorios, fixtures auxiliares y datos especificos de feature.

Cuando exista backend real, cambiaremos la implementacion dentro de `shared/repositories` sin rehacer imports en las vistas.
