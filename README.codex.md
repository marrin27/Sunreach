# App Noticias

Aplicacion social de noticias construida con Next.js y React. El producto combina un feed principal, exploracion de tendencias, foros, perfiles, listas, historial, notificaciones y detalle de publicaciones con media, comentarios y acciones de navegacion profunda.

Este README describe el proyecto desde la estructura real del codigo: rutas en `app/`, pantallas en `src/interfaces/`, dominio en `src/features/`, datos simulados en `src/mockData/` y componentes compartidos en `src/components/`.

## Stack

- Next.js 16 con App Router.
- React 19.
- Jest 30 y Testing Library sobre `jest-environment-jsdom`.
- CSS Modules para composicion de pantallas y componentes.
- Bootstrap y Font Awesome cargados globalmente desde CDN en `app/layout.jsx`.
- Alias de imports `@/*` apuntando a `src/*`.

## Puesta en marcha

Requisitos recomendados:

- Node.js compatible con Next 16.
- npm.

Instalacion:

```bash
npm install
```

Desarrollo:

```bash
npm run dev
```

Build de produccion:

```bash
npm run build
npm start
```

Tests:

```bash
npm test
```

Tests en modo watch:

```bash
npm run test:watch
```

Validacion especifica de limites CSS de perfil:

```bash
npm run check:profile-css-boundaries
```

## Rutas principales

La raiz redirige a `/home`. El contrato de rutas vive en `src/application/navigation/paths.js` y debe ser la fuente de verdad para construir paths.

- `/login`: acceso y creacion de sesion local.
- `/home`: feed principal.
- `/home/tabs/[tab]`: tabs del feed de inicio.
- `/explore`: exploracion y busqueda.
- `/explore/tabs/[tab]`: tabs de exploracion.
- `/explore/search`: resultados de busqueda.
- `/explore/trend/[trendId]`: detalle de tendencia.
- `/forums`: foros.
- `/forums/tabs/[tab]`: tabs de foros.
- `/forums/search`: busqueda de foros.
- `/forums/[forumId]`: detalle de foro.
- `/forums/[forumId]/tabs/[tab]`: tabs del detalle de foro.
- `/following`: perfiles seguidos.
- `/history`: historial.
- `/history/tabs/[tab]`: tabs de historial.
- `/notifications`: notificaciones.
- `/notifications/tabs/[tab]`: tabs de notificaciones.
- `/lists`: overview de listas.
- `/lists/[listId]`: detalle de lista.
- `/settings`: configuracion.
- `/settings/[section]`: seccion de configuracion.
- `/[scope]`: perfil por handle o scope.
- `/[scope]/tabs/[tab]`: tabs de perfil.
- `/news/[newsId]` y `/opinion/[opinionId]`: detalle global.
- `/[scope]/news/[newsId]` y `/[scope]/opinion/[opinionId]`: detalle con contexto.
- Rutas `photo/[mediaId]`: visualizacion de media asociada.

## Arquitectura

### `app/`

Contiene las rutas Next. Las paginas suelen ser adaptadores delgados que montan `NextRouteHost`, `RoutePageShell` o una ruta standalone de `src/application/pages`.

`proxy.js` protege todas las rutas salvo `/login`, recursos estaticos y API. Si no existe la cookie `app_token`, redirige a `/login?from=...`; si ya hay sesion y se entra en `/login`, redirige al destino seguro o a `/home`.

### `src/application/`

Capa de coordinacion de aplicacion:

- `navigation/`: registro de secciones, paths, tabs, scopes y utilidades de navegacion.
- `routeShell/`: host de rutas, contexto de shell y resolucion de seccion activa.
- `routeAdapters/`: adaptadores de rutas para perfiles, feeds, foros y media.
- `pages/`: wrappers que conectan rutas Next con interfaces.
- `state/`: estado global de UI y memoria de pagina.
- `auth/`: sesion de cliente.

`NextRouteHost` monta el contrato de navegacion para feeds y expone acciones globales mediante `AppShellContext`.

### `src/interfaces/`

Cada vista de producto vive aqui. El patron preferido es:

```text
src/interfaces/NombreVista/
  NombreVista.page.jsx
  NombreVista.module.css
  index.js
  hooks/
  feature-data/
  parts/
  adapters/
```

Las interfaces no deben importarse entre si. Si una pieza se reutiliza, debe bajar a `components/`, a `features/` o al minimo subarbol comun real.

### `src/components/`

Componentes reutilizables de UI y producto:

- `feeds/`: cards, detalle, media, acciones, comentarios, comportamiento de feeds y contratos.
- `menus/`: sidebar, tabs y menus secundarios.
- `bars/`: barras de busqueda, filtros y contexto.
- `aside/`: bloques del rail derecho.
- `modals/`: compositores y editores.
- `feedback/`: toasts y provider de feedback.
- `uiUtils/`: utilidades visuales pequenas.

### `src/features/`

Logica de dominio compartida por varias interfaces:

- `feeds/`: routing, seleccion, repositorio de entidades y contrato cross-view.
- `forums/`: repositorios, seed, selectores y mutaciones.
- `lists/`: repositorio, limites, formateo y contexto de listas de usuario.
- `search/`, `following/`, `history/`, `notifications/`, `explore/`: repositorios y configuracion de dominio.

### `src/mockData/`

Backend simulado. Toda entidad visible debe existir aqui o derivarse desde estos datasets. Los contratos principales se validan en `src/mockData/__tests__/schemaGovernance.contract.test.js`.

### `src/repositories/`

Normalizacion, hidratacion y selectores para entidades canonicas como perfiles, news y opinion.

### `src/i18n/`

Internacionalizacion con recursos en `es`, `en` y `fr`. El idioma por defecto es `es`, definido en `src/i18n/resources.js`.

Toda etiqueta visible nueva debe salir de i18n mediante `t(...)` o una utilidad estatica equivalente cuando el contexto sea no React.

### `src/layout/`

Scaffold de pantallas. `AppThreeColumnScreen` es la fuente de verdad para pantallas de tres columnas: sidebar, columna principal y aside.

## Providers globales

`src/application/AppProviders.jsx` monta el stack persistente:

- `I18nProvider`: idioma y traducciones.
- `UiStoreProvider`: autenticacion de cliente, tema y tamano de fuente.
- `UserListsProvider`: estado de listas del usuario.
- `FeedbackProvider`: feedback transitorio.
- `MediaPlaybackProvider`: reproduccion media en feeds.
- `PageMemoryProvider`: restauracion de estado por pagina.

Los providers especificos de vista deben quedarse dentro de su interfaz o ruta para que su estado se reinicie con la pantalla logica.

## Layout y UI

- Usa `AppThreeColumnScreen` para vistas de tres columnas.
- No sobrescribas anchuras estructurales ni paddings del layout comun.
- El aside esta presente en todas las vistas salvo Explore, con buscador, tendencias y fuentes destacadas cuando aplique.
- Evita estilos de tarjeta decorativos en listados principales: los feeds y listas usan separadores y targets interactivos claros.
- No fuerces composicion visual sin necesidad: evita `contain: paint`, `will-change`, `transform: translateZ(0)` y promociones de capa en scrollers, botones, acciones o wrappers grandes salvo causa tecnica documentada.
- En modales y compositores, sigue la estructura del compositor de `NewsDetailPanel` y `NewsComposerModal`.

## Contratos de datos

### Perfiles

Los perfiles canonicos viven en `src/mockData/profiles/` y deben ser unicos por `handle`.

Campos esperados:

```js
{
  id,
  displayName,
  handle,
  initials,
  avatarUrl,
  avatarColor,
  coverImage,
  coverAlt,
  bio,
  location,
  website,
  joined,
  stats: {
    following,
    followers,
    news,
    highlights,
  },
  highlights,
  mutualConnections,
  recommendedProfiles,
  timeline,
}
```

### News

Las news siguen el modelo global y no deben usar `createdAt`, `time`, `minutesAgo` ni campos temporales duplicados.

Campos esperados:

```js
{
  id,
  displayName,
  handle,
  initials,
  avatarUrl,
  tone,
  text,
  newsedAt,
  media,
  stats: {
    replies,
    retweets,
    likes,
    dislikes,
    views,
  },
  comments,
  attachments: {
    media,
    links,
  },
}
```

### Comentarios

```js
{
  id,
  displayName,
  handle,
  initials,
  avatarUrl,
  text,
  newsedAt,
  likes,
  dislikes,
  replies,
}
```

## Convenciones de desarrollo

- No dupliques contratos de rutas: usa `ROUTE_PATHS` y builders existentes.
- No declares identidades fuera de `profiles`.
- No inventes entidades en vistas; primero agregalas al backend simulado.
- Manten helpers y constantes en el minimo subarbol comun real.
- No crees carpetas `shared/` nuevas salvo decision explicita.
- Evita prop drilling: si una accion cruza varias ramas o niveles, usa contexto local o de dominio.
- En tabs hidratados desde props o ruta, solo rehidrata cuando cambia la identidad logica (`routeKey`, `profileId`, `normalizedHandle`, etc.).
- No dejes archivos puente no-index que solo reexporten imports.
- Si una vista crece, divide en `parts/` por responsabilidad y evita imports cruzados de CSS central.

## Testing

El proyecto usa Jest con `next/jest`, `jsdom` y `src/setupTests.js`.

Tipos de tests existentes:

- Contratos de datos mock.
- Contratos de adapters de feed.
- Navegacion y rutas.
- Comportamiento cross-view de feeds.
- Componentes de media y modales.
- Controladores de vistas.
- Limites de layout y CSS en zonas sensibles.

Para cambios pequenos, ejecuta el test mas cercano al area modificada. Para cambios de rutas, contratos de datos, feeds o estado global, ejecuta tambien `npm test`.

## Guia rapida para anadir una vista

1. Crea `src/interfaces/NuevaVista/NuevaVista.page.jsx`.
2. Anade `NuevaVista.module.css`, `index.js`, `hooks/`, `feature-data/` y `parts/` si aplica.
3. Declara rutas en `src/application/navigation/paths.js`.
4. Registra la seccion en `src/application/navigation/sections.js` si aparece en navegacion.
5. Crea el adaptador de pagina en `src/application/pages/` solo si la ruta necesita coordinacion adicional.
6. Crea la ruta en `app/`.
7. Usa `AppThreeColumnScreen` si es una pantalla de tres columnas.
8. Alimenta la vista desde repositorios, feature-data o mockData, nunca desde entidades inventadas en el JSX.
9. Anade textos a `src/i18n/locales/{locale}/`.
10. Cubre rutas, datos o interacciones nuevas con tests enfocados.

## Guia rapida para tocar feeds

- Revisa `src/components/feeds/behavior/` antes de cambiar acciones.
- Revisa `src/features/feeds/routing/` antes de cambiar navegacion de detalle o media.
- Manten la semantica cross-view: abrir detalle, cerrar detalle, abrir media y volver deben respetar el contexto de origen.
- Si el feed pertenece a un foro exclusivo, el scope debe salir del foro antes que del handle de autor.

## Guia rapida para datos mock

1. Agrega o actualiza entidades canonicas en `src/mockData/`.
2. Hidrata identidades con repositorios o normalizadores existentes.
3. Incluye suficientes filas para probar scroll.
4. Mezcla contenido largo/corto y con/sin imagenes cuando sea una lista o feed.
5. Ejecuta el contrato de schema:

```bash
npm test -- --runTestsByPath src/mockData/__tests__/schemaGovernance.contract.test.js
```

## Checklist antes de cerrar un cambio

- La vista usa rutas, i18n y datos canonicos.
- No hay imports entre interfaces.
- No hay textos visibles hardcodeados.
- No hay campos temporales prohibidos en news.
- No hay prop drilling nuevo innecesario.
- No se han alterado los limites del layout de tres columnas.
- No se han agregado `contain: paint`, `will-change` o transforms preventivos.
- Los tests relevantes pasan o queda documentado por que no se ejecutaron.
