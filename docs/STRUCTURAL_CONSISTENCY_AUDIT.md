# Auditoria de consistencia estructural

Fecha: 2026-05-22

## Objetivo

Esta auditoria aplica la prueba de localizacion:

> Un desarrollador que solo vea la estructura de directorios, los nombres de
> archivo y el contenido de esos archivos debe poder localizar donde anadir,
> modificar o eliminar una responsabilidad manteniendo la coherencia del repo.

Si esa prueba falla, la responsabilidad esta mal ubicada, mal nombrada o mal
delimitada.

## Alcance revisado

- `src/interfaces/**`
- `src/features/**`
- `src/repositories/**`
- `src/application/**`
- `app/**`
- `AGENTS.md`
- `docs/ARCHITECTURE.md`
- `docs/FRONTEND_BACKEND_TRANSITION.md`
- README de `src/features` y `src/repositories`

La auditoria se centra en ownership, naming, limites entre capas y transicion de
mock a backend real. No es una revision visual ni una revision funcional
exhaustiva de cada vista.

## Estado general

La base del repo ya tiene un patron reconocible:

- Las interfaces principales usan `{Vista}.page.jsx`, `{Vista}.module.css`,
  `hooks/`, `parts/` y normalmente `feature-data/`.
- `features/` contiene dominios usados desde varias zonas.
- `repositories/` contiene entidades canonicas y normalizacion/hidratacion
  compartida.
- La integracion backend reciente de Login, Home feed y Profile tiene ya una
  frontera localizable:
  - `src/interfaces/Login/feature-data/login.api.js`
  - `src/interfaces/Home/feature-data/home.api.js`
  - `src/interfaces/Profile/feature-data/profile.api.js`

El problema principal no es que no haya patron. El problema es que varias
fronteras todavia permiten dos caminos publicos para la misma responsabilidad:
mock estatico frente a carga async, acceso por archivo interno frente a barrel,
y reglas escritas antiguas frente al arbol real.

## Hallazgos pendientes

### Alta: el modo API real todavia puede ocultar fallos volviendo a mock

Evidencia:

- `src/repositories/shared/apiRepository.js`
  - `resolveApiOrMock()` vuelve a `mockResolver()` tras cualquier error de GET.
  - `mutateApiOrMock()` vuelve a `mockResolver()` tras cualquier error de POST.
- `src/interfaces/Home/feature-data/home.api.js`
  - `createNews()` y `createNewsComment()` tambien vuelven a mock tras fallo de
    la llamada real.
- `docs/BACKEND_TODO.md` ya reconoce este comportamiento temporal.

Impacto:

- Un desarrollador puede conectar un endpoint y ver UI aparentemente funcional
  aunque la API haya fallado o el contrato sea incorrecto.
- La ruta de depuracion queda ambigua: mirar la vista no basta para saber si el
  dato visible vino del backend o del simulador.
- Este patron no sirve para endpoints declarados reales como fuente de verdad.

Accion recomendada:

1. Separar contratos "mock mientras no hay endpoint" de contratos "endpoint
   real obligatorio".
2. En modo real, los endpoints ya integrados deben propagar error a UI y no
   caer a mock.
3. Mantener fallback solo en operaciones que sigan listadas en
   `docs/BACKEND_TODO.md` como simulacion temporal.

### Alta: hay dos superficies publicas para datos de feature, async y snapshot

Evidencia:

- `src/features/lists/repositories/listRepository.js` exporta
  `listListsOverview()` y `listFeaturedSources()`, pero tambien
  `LISTS_OVERVIEW` y `LISTS_FEATURED_SOURCES`.
- `src/features/history/repositories/historyRepository.js` exporta
  `listHistory*()` y tambien `HISTORY_NEWS`, `HISTORY_PEOPLE`,
  `HISTORY_SOURCES`.
- `src/features/following/repositories/followingRepository.js` exporta
  `listFollowing*()` y tambien `FOLLOWING_PROFILES`,
  `FOLLOWING_SUGGESTIONS`.
- Consumidores activos siguen leyendo snapshots estaticos:
  - `src/interfaces/Lists/hooks/useListsDerivedData.js`
  - `src/interfaces/History/History.page.jsx`
  - `src/interfaces/Following/hooks/useFollowingController.js`
  - `src/interfaces/Home/hooks/useHomeFeedState.js`

Impacto:

- Al anadir un endpoint, tocar el metodo `list*()` no garantiza que la UI use
  ese endpoint.
- Un desarrollador debe buscar por nombre de constante y por nombre de funcion
  para saber cual es la frontera real de datos.
- La transicion backend queda repartida por consumidor en vez de quedar
  encapsulada por contrato.

Accion recomendada:

1. Elegir por feature una superficie publica por dato que vaya a ser remoto.
2. Para datos de servidor, hacer que la UI consuma funciones async/hook de carga.
3. Reservar snapshots constantes para configuracion puramente local o fixtures
   internos, no como alternativa publica al endpoint.

### Media: la politica de imports publicos de `features` no se cumple de forma uniforme

Evidencia:

- `src/features/README.md` pide importar desde el barrel publico del dominio.
- `features/forums/repositories` si tiene `index.js` y los consumidores no
  importan sus modulos internos.
- Otras features exponen directamente archivos concretos a muchos consumidores:
  - `features/lists/repositories/listRepository.js`
  - `features/history/repositories/historyRepository.js`
  - `features/following/repositories/followingRepository.js`
  - `features/explore/repositories/exploreRepository.js`
  - `features/search/repositories/searchRepository.js`

Impacto:

- El nombre de archivo concreto se vuelve contrato publico.
- Mover o dividir un repository exige actualizar imports por todo el repo.
- Dos dominios con la misma categoria de responsabilidad se consumen de forma
  distinta.

Accion recomendada:

1. Crear barrels publicos por feature/repository donde el dominio sea consumido
   externamente.
2. Actualizar imports externos a esos barrels.
3. Mantener imports internos directos solo dentro del propio dominio.

### Media: la taxonomia real de carpetas de interfaz es mas amplia que el contrato escrito

Evidencia:

- El patron base esta documentado para `hooks/`, `feature-data/` y `parts/`.
- El arbol real usa tambien:
  - `adapters/` para contratos de feeds.
  - `contexts/` o `context/` para estado compartido local.
  - `model/` para helpers de read model y permisos de UI.
  - `routing/` para navegacion local.
  - `state/` para snapshots de vista.
  - `shared/` dentro de alguna interfaz para estilos de minimo subarbol comun.
- Esos usos existen en Home, Profile, Forums, Lists, History y Explore.

Impacto:

- El desarrollador sabe donde va un hook o una API, pero no tiene una regla
  unica para decidir entre `model/`, `feature-data/`, `state/` y `adapters/`.
- La estructura es legible caso a caso, pero no es predecible para nuevas
  responsabilidades similares.

Accion recomendada:

1. Documentar la taxonomia permitida de subcarpetas de interfaz y su ownership.
2. Decidir explicitamente si `model/` queda permitido para read models locales
   o si esos helpers deben pasar a `feature-data/`.
3. Mantener `adapters/`, `routing/`, `contexts/` y `state/` solo cuando la
   responsabilidad no encaje mejor en `hooks/`, `feature-data/` o `parts/`.

## Correcciones aplicadas durante la auditoria

- `AGENTS.md` ya incluye la prueba de localizacion y la regla de placement para
  endpoints de vista frente a endpoints de dominio.
- `AGENTS.md` ya refleja que el patron de logica de interfaces es `hooks/`, no
  `logic/`.
- `AGENTS.md` ya no manda crear `src/shared/` para elementos compartidos,
  contexts, estilos o i18n; remite al minimo subarbol comun real y a
  `src/i18n/locales`.
- `docs/ARCHITECTURE.md` ya describe una transicion activa de mock a backend
  real, no un frontend sin backend.
- `docs/MOCK_DATA.md` ya trata mock data como soporte de flujos no integrados,
  no como prueba de que el backend completo no exista.
- `docs/FRONTEND_BACKEND_TRANSITION.md`,
  `src/features/README.md` y `src/repositories/README.md` ya explican que una
  API usada solo por una interfaz puede vivir en su `feature-data/`.
- `src/interfaces/Home/feature-data/home.http.js` se elimino porque solo era un
  puente de imports hacia `httpClient`.
- La API de Profile usada por su interfaz vive en
  `src/interfaces/Profile/feature-data/profile.api.js`, no en un selector
  generico de perfiles.

## Orden recomendado de saneamiento

1. Cerrar el fallback automatico a mock para endpoints que ya sean reales.
2. Elegir superficies publicas async para features que van a backend y retirar
   snapshots publicos alternativos cuando dejen de ser necesarios.
3. Normalizar imports publicos de features mediante barrels.
4. Completar la taxonomia de subcarpetas de interfaz y revisar `model/` frente
   a `feature-data/` con esa regla ya escrita.

## Criterio de cierre

Una zona queda estructuralmente saneada cuando:

- Hay una sola frontera publica para cada responsabilidad.
- El nombre y la carpeta de esa frontera indican su owner.
- Los consumidores no dependen de archivos internos que el owner deberia poder
  reorganizar.
- En modo backend real, un fallo real se ve como fallo y no como exito mock.
