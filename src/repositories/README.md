# src/repositories

Esta carpeta define la frontera de acceso a datos que consume el frontend.

## Capas Vigentes

- `src/mockData/**`: datos canonicos del backend simulado. Aqui viven datasets, catalogos y estructuras base del dominio; sin selectores, normalizadores ni hidratacion.
- `src/repositories/**`: capa de acceso, composicion y funcionalidad derivada. La UI, hooks, contextos y logica transversal leen/escriben aqui, no contra `src/mockData` directamente.
- `src/test-utils/**`: reservado para fixtures auxiliares y utilidades de test. Si un dataset pasa a ser fuente principal del dominio, debe salir de aqui.
- `interfaces/**/feature-data/**` y configuracion local de componentes: UX/presentacion estrictamente local y no canonica (tabs locales, labels, orden visual, toggles de UI).
- No usar `feature-data` como semi-fuente de entidades globales. Si el dato representa perfiles, news, listas o notificaciones, debe vivir en `src/mockData/**` y exponerse via `src/repositories/**` o `src/features/{dominio}/repositories/**`.

## Diferencia con `src/features`

- `src/repositories/**` contiene entidades canonicas globales del backend simulado y contratos compartidos de datos: perfiles, news, opiniones, normalizacion e hidratacion transversal.
- `src/features/{dominio}/repositories/**` contiene acceso y composicion de datos propios de una feature concreta cuando esa feature se consume desde varias zonas de la app.
- `src/interfaces/{Vista}/feature-data/**` queda para configuracion y datos estrictamente locales de una vista.

Si una logica solo la consume una pantalla, no debe subir a `features` ni a `repositories`. Si la consumen varias pantallas o la capa de aplicacion, puede vivir en `features`. Si representa una entidad global canonica, debe vivir en `repositories`.

## Regla Aplicada

Los modulos grandes del dominio (`profiles`, `feed/opinions`, `feed/news`) conservan unicamente sus datasets canonicos, mientras que la hidratacion, normalizacion, selectores y ensamblado viven en `src/repositories/**`.

## Objetivo

Separar con claridad dominio canonico de datos, composicion y funcionalidad en repositorios, fixtures auxiliares y datos especificos de feature.

Cuando exista backend real, cambiaremos la implementacion dentro de `src/repositories` y `src/features/{dominio}/repositories` sin rehacer imports en las vistas.
