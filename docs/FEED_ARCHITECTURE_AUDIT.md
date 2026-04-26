# Auditoría técnica — Arquitectura del sistema de feeds

## Fecha

- 2026-04-26.

## Alcance analizado

Se inspeccionó la cadena completa de renderizado/interacción del feed:

- Árbol de UI: `FeedItemList` → `NewsCard|OpinionCard` → `FeedItemCard` → `FeedItemBody`/`FeedItemMediaGrid`/`FeedItemActionsBar`.
- Overlays y detalle: `FeedMediaViewer`, `FeedDetailPanel`, `NewsDetailPanel`, `OpinionDetailPanel`.
- Enrutado y navegación: `feedNavigationContract`, `feedRouteHelpers`, `useFeedRouteBridge`, `feedRouteContext`, rutas Next.
- Registro de handlers por vista: `registerInteractionHandlers` en Home, Explore/TrendDetail, Lists, History, Forums.

---

## 1) Componentes que forman actualmente el sistema de feeds

## Núcleo render

- `src/components/feeds/index.js`
  - Exporta `FeedItemList`, `FeedItemCard`, `FeedDetailPanel`, `NewsDetailPanel`, `OpinionDetailPanel`, `FeedMediaViewer`.
  - `FeedItemList` decide tarjeta por `type` (`news` u `opinion`) y reenvía **todos** los `...cardProps` sin contrato estricto.

- `src/components/feeds/news/NewsCard.jsx`
  - Adapta `news` a `FeedItemCard` con `buildNewsFeedItem` + `createNewsCardConfig`.

- `src/components/feeds/opinion/card/OpinionCard.jsx`
  - Adapta `opinion` a `FeedItemCard` con `buildOpinionFeedItem` + `useOpinionCardConfig`.

- `src/components/feeds/feedCard/FeedItemCard.jsx`
  - Pieza crítica de interacción.
  - Define click principal de card (`handlePrimarySelect`), click de media (`handleMediaClick`), apertura de perfil, reply modal e integración con `FeedInteractionContext`.

## Subárbol de interacción dentro de card

- `FeedItemHeader`: avatar/autor clicables con `stopPropagation`.
- `FeedItemBody`: texto, media grid, links, nota comunidad y barra de acciones.
- `FeedItemMediaGrid`: botones de imagen/video que disparan `onMediaSelect`.
- `FeedItemActionsBar`: múltiples botones internos con `stopPropagation`.

## Detalle y media

- `FeedDetailPanel` + `useFeedDetailController`
  - Controla comentarios, modo conversación, viewer inline y sincronización con ruta de media.

- `FeedMediaViewer`
  - Overlay de media con panel derecho opcional (`DetailPanelComponent`) y navegación entre media.

## Navegación/contrato

- `FeedInteractionContext`
  - Exposición de API global (`openFeedDetail`, `openNewsDetail`, `openOpinionDetail`, `closeFeedDetail`, etc.) + registro dinámico de handlers por vista.

- `createFeedNavigationContract`
  - Construcción de path detalle/media, snapshot de origen, `returnTo` y cierre.

- `feedRouteHelpers`
  - Helpers de parse/build para rutas detail/media (scoped o no scoped).

- `useFeedRouteBridge`
  - Sincroniza ruta de media al abrir/cerrar viewer y restaura scroll.

---

## 2) Dónde se usa el feed actualmente

Uso directo de `FeedItemList` detectado en:

- Home
- Explore > TrendDetail
- Explore > SearchResults (NewsResultsList)
- Lists > AddNewsToList
- Lists > ListDetail
- Forums > ForumDetail (news/opinions)
- Profile > Timeline (news/opinions)
- History
- `ForumHomeFeedSection` (Home foros)

Además, detalle/media aparecen en:

- `NewsDetailPanel` en Home/History/Explore/Search/Lists/Forums
- `OpinionDetailPanel` en Forums/Profile
- `FeedMediaViewer` en `FeedItemCard`, `FeedDetailPanel` y rutas Next (`FeedMediaNextPage`)

---

## 3) Diferencias reales entre vistas al invocar el feed

## a) API de `FeedItemList` inconsistente

`FeedItemList` no define un contrato cerrado: recibe `...cardProps` y los reenvía a cada card.
Esto permite que cada vista “inyecte” comportamiento distinto (por ejemplo `onSelect`, `onOpenDiscussion`, `onReportToForum`, `onOpenProfile`, flags de moderación, etc.) sin una política común.

## b) Estrategias mixtas para abrir detalle

Se observan tres patrones:

1. Vistas que dependen de `registerInteractionHandlers` + `openFeedDetailIfAvailable` (Home, TrendDetail, Forums).
2. Vistas que llaman `openFeedDetail` y además hacen selección local (Profile, Lists).
3. Vistas que navegan manualmente (`History` construye path con `buildNewsPath` + `appendReturnToQuery`) en lugar de usar contrato único.

Resultado: el mismo click puede ejecutar distintas rutas lógicas según vista.

## c) Estado local + estado de ruta simultáneos

Varias vistas mantienen `selectedNewsId` local mientras también empujan ruta. Esto duplica “source of truth” (URL + estado local) y abre puerta a desincronización.

## d) Scope de rutas variable

Hay vistas que inyectan `routeContext` (foro/perfil), otras lo derivan por entidad, otras navegan sin scope. Esto genera rutas distintas para la misma entidad según punto de entrada.

---

## 4) Flujo de interacción actual (clicks)

## Click en card completa

- `FeedItemCard` usa `onClick` en `<article>` y ejecuta `handlePrimarySelect(item)`.
- `handlePrimarySelect` puede venir de `onSelect` externo o del contexto (`openNewsDetail/openOpinionDetail`).

## Click en texto de card

- Cae en el mismo `onClick` del artículo (abre detalle/navega según handler activo).

## Click en media

- `FeedItemMediaGrid` dispara `onMediaSelect(event, index)`.
- `FeedItemCard.handleMediaClick` hace `event.stopPropagation()`.
- Si la card es interactiva y existe `openFeedDetail`, llama `handlePrimarySelect(item, { mediaId, mediaType })`.
- Si no se cumplen condiciones, abre `mediaViewer.openMediaViewer(index)` local.

Observación clave:
El destino de click en media no está gobernado por una política única; depende de:

- si `handlePrimarySelect` está definido,
- si `openFeedDetail` existe,
- y de cómo cada vista registró handlers.

## Click en botones de acción

- `FeedItemActionsBar` aplica `event.stopPropagation()` en botones interactivos (reply/like/save/edit/discussion).
- Esto en general evita abrir detalle por burbujeo.

## Click en links internos

- `FeedItemLinkPreviews` recibe `onLinkClick` y en feed body se pasa `event.stopPropagation()`, correcto.

## Click avatar/usuario

- `FeedItemHeader` hace `stopPropagation` y llama `onOpenProfile`.

---

## 5) Problemas de propagación/eventos detectados

1. **Card interactiva como `<article role="button">` con múltiples controles interactivos internos** (botones/enlaces). Aunque hay `stopPropagation` en muchos casos, sigue siendo una composición frágil de “botón contenedor + botones hijos”.

2. **Ruta de media condicionada por disponibilidad de `openFeedDetail`**:
   si falta en un contexto, media click cae al viewer local; si existe, navega por ruta.
   El comportamiento final cambia por wiring de contexto, no por regla fija de producto.

3. **Registro dinámico de handlers por `registerInteractionHandlers` (Map + “último gana”)**:
   cuando coexisten árboles/montajes, el handler activo puede variar según orden de montaje.

4. **Doble dispatch en algunos controladores**:
   hay lugares donde se llama `openFeedDetail` y también selección local (`openDetail`/`setSelected...`) en la misma acción.

---

## 6) Revisión de rutas del feed

## Fortalezas

- Existe base central (`feedRouteHelpers`, `feedNavigationContract`) para construir parse/build.

## Inconsistencias

1. **Construcción manual de rutas en vistas** (`History`), fuera del contrato central.
2. **Scope no siempre uniforme** (perfil/foro/global) según quién invoca.
3. **Múltiples capas con responsabilidades solapadas**:
   - `feedRouteHelpers`
   - `feedNavigationContract`
   - `useFeedRouteBridge`
   - lógica de vistas

Esto dificulta garantizar estructura URL única para un mismo caso de uso.

---

## 7) Apertura MediaViewer vs DetailPanel (causa del bug principal)

Regla actual en `FeedItemCard.handleMediaClick`:

- Si hay ruta/interacción disponible (`isInteractive && selectedMediaItem?.id && canOpenMediaRoute`) → delega en `handlePrimarySelect` con `mediaId`.
- Si no → abre viewer local.

Por diseño actual, un mismo click en media puede:

- abrir ruta de media (que monta viewer con panel detalle),
- abrir viewer inline local,
- o, si el handler no respeta `mediaId`, abrir solo detalle.

**Causa probable más fuerte de inconsistencias**:
no existe un “router de interacción” único que priorice media-click por encima de card-click con contrato obligatorio.

---

## 8) Causas raíz (root causes)

1. **No hay API estricta única del feed**: `FeedItemList` reenvía props libres.
2. **Acoplamiento al contexto de montaje**: comportamiento depende de handlers registrados por cada vista.
3. **Duplicación de fuentes de verdad**: URL + estado local de selección en paralelo.
4. **Rutas no completamente centralizadas**: aún hay navegación manual.
5. **Política de interacción distribuida**: card/media/profile/actions se resuelven en múltiples capas sin una matriz declarativa única.

---

## 9) Propuesta de arquitectura unificada (single source of truth)

## A. `FeedBehaviorContract` (nuevo contrato único)

Crear un contrato de alto nivel, por ejemplo:

```ts
type FeedBehaviorContract = {
  mode: "routed" | "embedded";
  entityType: "news" | "opinion";
  scopeResolver?: (entity) => RouteContext | null;
  onOpenDetail?: (entity, ctx) => void; // fallback embedded
  onOpenMedia?: (entity, media, ctx) => void; // fallback embedded
  onOpenProfile?: (profile, ctx) => void;
};
```

Regla de oro:

- **media-click siempre evalúa primero `onOpenMedia`**.
- `card-click` usa `onOpenDetail`.
- Nunca mezclar reglas por vista dentro de `FeedItemCard`.

## B. `FeedInteractionRouter` (único punto de decisión)

Extraer de `FeedItemCard` la lógica condicional de click y llevarla a un módulo puro:

- `resolveFeedInteraction({ action: 'card'|'media'|'profile'|'action', entity, media, contract, routeCapabilities })`
- salida determinista: `OPEN_MEDIA`, `OPEN_DETAIL`, `OPEN_PROFILE`, `NOOP`.

Ventaja: test unitario exhaustivo de matriz de interacción, independiente de React.

## C. `FeedRouteService` (single source para URLs)

Consolidar en un solo servicio:

- buildDetailPath
- buildMediaPath
- parseDetailPath
- deriveScope
- append/resolve return paths

Y prohibir construcción manual en vistas (History/otras).

## D. `FeedContainerAdapter` por vista (adaptación controlada)

Cada vista solo define datos y contexto (scope/origen), no comportamiento interno:

- `HomeFeedAdapter`
- `ProfileFeedAdapter`
- `ForumFeedAdapter`
- etc.

El adapter produce `FeedBehaviorContract` estándar.

## E. URL como fuente única de selección en modo `routed`

Cuando `mode='routed'`, eliminar dependencia de `selectedNewsId` para abrir/cerrar detalle (mantener solo estados UI no navegables).

---

## 10) Refactor por fases (sin cambios masivos de golpe)

## Fase 1 — Congelar contrato y comportamiento

1. Introducir `FeedBehaviorContract` + `FeedInteractionRouter` sin romper API actual.
2. Conectar `FeedItemCard` al router (manteniendo compatibilidad con props actuales).
3. Añadir tests de matriz de clicks (card/media/buttons/profile/link).

## Fase 2 — Centralización de rutas

1. Crear `FeedRouteService` y migrar `History` + puntos manuales.
2. Mantener wrappers deprecated temporalmente (`feedRouteHelpers`) apuntando al servicio.
3. Tests cross-view de path parity (misma entidad + mismo scope = misma URL).

## Fase 3 — Adaptadores por interfaz

1. En cada vista, reemplazar props ad-hoc por adapter estándar.
2. Reducir `registerInteractionHandlers` solo a integración de lifecycle, no para redefinir semántica core.

## Fase 4 — Limpieza y eliminación legacy

1. Eliminar rutas/ramas redundantes de selección local donde `mode='routed'`.
2. Eliminar flags duplicados y callbacks equivalentes.
3. Endurecer tipos/prop-contract para evitar regresiones.

---

## 11) Tests y comprobaciones recomendadas

## Unit

1. `FeedInteractionRouter`:
   - media-click siempre prioriza media.
   - action buttons no abren card.
   - profile click no abre detalle.

2. `FeedRouteService`:
   - igualdad de rutas cross-view.
   - precedence de scope (incluyendo `forumOnly === true`).
   - parse/build roundtrip.

## Integration (React)

1. Misma `FeedItemCard` montada en Home/Profile/Forums produce misma semántica de click.
2. Click en media abre viewer (no detail panel) en todos los contexts.
3. Close media retorna a ruta origen y restaura scroll.

## E2E

1. Flujo end-to-end: Home → media → back; Profile → media → back; Forums scoped → media → back.
2. Validar estructura URL y estado visual final.

---

## 12) Riesgos actuales si no se corrige

- Reaparición sistemática de bugs al añadir vistas.
- Mayor complejidad mental para mantener feed.
- Divergencia de UX entre interfaces.
- Mayor probabilidad de regressions en routing/media/detail.

---

## 13) Recomendación ejecutiva

Priorizar Fase 1 + Fase 2 primero (contrato de interacción + rutas), porque atacan la causa raíz de inconsistencias sin bloquear el resto del producto. Después migrar vistas por adaptadores en fases pequeñas.

Con ese enfoque, añadir una nueva vista debería ser: “inyectar datos + declarar adapter”, no reescribir comportamiento del feed.
