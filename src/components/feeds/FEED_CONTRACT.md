# Feed Contract

Toda vista nueva que renderice `FeedItemList` debe crear un adapter local y pasar
`feedBehaviorContract`.

El adapter declara:
- `mode`: `routed` si la URL gobierna detalle/media; `embedded` si la vista usa preview local.
- `entityType`: `news` u `opinion`.
- `scopeResolver` o `routeContext` si la entidad vive bajo perfil o foro.
- `onOpenDetail`, `onOpenMedia` y `onOpenProfile`.
- `originPath`/`returnTo` cuando la vista debe volver al listado original.

Reglas:
- Click en media siempre se resuelve como `OPEN_MEDIA`.
- Click en card se resuelve como `OPEN_DETAIL`, salvo adapters embedded que declaren otra accion local.
- Click en avatar se resuelve como `OPEN_PROFILE`.
- Botones internos y enlaces no abren detalle.
- Las rutas de detalle/media se construyen con `FeedRouteService` o wrappers que delegan en el.
- No usar `onSelect` ni `onOpenDiscussion` para semantica critica; son compatibilidad legacy.
- `registerInteractionHandlers` es solo puente temporal para llamadas externas, no para definir card/media/profile.

## Legacy y migracion

- `onSelect` esta deprecated para cards de feed. No debe decidir card-click,
  media-click ni perfil si existe `feedBehaviorContract`.
- `FeedItemList` detecta props semanticas legacy (`onSelect`,
  `onOpenDiscussion`) y las ignora. Los adapters deben declarar la semantica
  con `onOpenDetail`, `onOpenMedia`, `onOpenProfile` u `onOpenAction`.
- `onOpenDiscussion` solo puede mantenerse como accion interna de reply/
  discursion dentro de la barra de acciones. No debe usarse como apertura
  principal de card.
- `registerInteractionHandlers` es un puente temporal para llamadas externas
  cuando una vista ya esta montada. No puede redefinir media-click, card-click
  ni profile-click de un feed que tenga contrato.
- Los flujos embedded deben nombrar su intencion en el adapter. Por ejemplo,
  AddNewsToList declara el preview local en `onOpenDetail` del contrato; no usa
  `onSelect` generico.
- Si una nueva vista necesita comportamiento especial, crear un adapter propio
  o una factory pequena que devuelva `FeedBehaviorContract`. No anadir flags
  sueltos ni rutas manuales en la vista.

## Aperturas externas y registry legacy

- `registerInteractionHandlers` es temporal. Solo existe para compatibilidad
  con vistas ya montadas que aun mantienen panel local, fallback local o
  restauracion de estado.
- Nuevas vistas no deben registrarse en el registry. Deben declarar un adapter
  y, para aperturas externas, navegar mediante URL.
- Una apertura externa routed debe construir su destino con `FeedRouteService`:
  detail path, media path, scope y `returnTo`/`originPath`.
- La vista destino debe hidratar detalle/media desde la URL. Si la vista todavia
  necesita `selectedNewsId`, `selectedOpinionId` u otro estado local, ese estado
  debe ser fallback o UI local, no la semantica principal del feed.
- Los adapters gobiernan los clicks internos: card, media, perfil y acciones.
  El registry no puede decidir media-click, profile-click ni card-click de un
  feed migrado.
- Se permite mantener un handler registrado solo si documenta un flujo temporal:
  panel embedded/local, preview, restauracion de scroll o integracion externa no
  migrada.
- Para migrar un handler registrado, mover la apertura a un punto explicito de
  navegacion: resolver entidad/scope, llamar a `FeedRouteService`, preservar
  `returnTo` y dejar que el route host hidrate la vista.
- History es el primer piloto sin `registerInteractionHandlers`: sus clicks
  internos siguen usando `HistoryFeedAdapter`, y las aperturas externas caen en
  `openFeedDetail` routed del provider.
- TrendDetail tambien funciona sin registry: sus clicks internos usan
  `TrendDetailFeedAdapter`, conservan `originPath` de la tendencia, y las
  aperturas externas caen en `openFeedDetail` routed del provider.
- Forums ya no usa registry: las aperturas externas de news en Foros derivan
  `routeContext` desde `entity.forum.routeId`/`forumId` en `feedNavigationContract`;
  los clicks internos siguen usando `ForumFeedAdapter`.

## Estado de migracion del registry

| Vista | Registry | Clasificacion | Justificacion |
|-------|----------|---------------|---------------|
| History | Sin registry | A | Clicks internos via HistoryFeedAdapter; apertura externa via openFeedDetail routed |
| TrendDetail | Sin registry | A | Clicks internos via TrendDetailFeedAdapter; apertura externa via openFeedDetail routed |
| Home | Sin registry | A | Clicks internos via HomeFeedAdapter; apertura externa via openFeedDetail routed |
| Lists/ListDetail | Sin registry | A | ListDetailFeedAdapter maneja card/media; apertura externa via openFeedDetail routed |
| Forums | Sin registry | A | `feedNavigationContract` deriva routeContext de foro desde metadata de entidad mientras activeSection es Foros |
| Profile | Sin registry | A | Clicks internos via ProfileFeedAdapter; apertura externa via openFeedDetail routed |
| SearchResults | Sin registry | A | Clicks internos via SearchResultsFeedAdapter; apertura externa via openFeedDetail routed |
| AddNewsToList | Embedded sin registry | D | Preview local via onPreviewNews en AddNewsToListFeedAdapter; no forzar URL-only |

### Clasificacion

- **A**: Se puede eliminar registerInteractionHandlers ahora
- **B**: Se puede migrar parcialmente
- **C**: No se puede eliminar todavia (panel local/fallback/restauracion)
- **D**: No se puede eliminar (flujo embedded real)

### Condiciones para eliminacion

Para que una vista pueda eliminar su registry:
1. Clicks internos usan adapter (`feedBehaviorContract`)
2. card-click usa `FeedBehaviorContract.onOpenDetail`
3. media-click usa `OPEN_MEDIA`
4. profile-click usa `OPEN_PROFILE`
5. Apertura externa puede caer en `openFeedDetail` routed del provider
6. `FeedRouteService` construye la ruta
7. `returnTo` se conserva
8. `originPath` se conserva
9. scope se conserva si aplica
10. La vista hidrata desde URL
11. Tests cubren el flujo
