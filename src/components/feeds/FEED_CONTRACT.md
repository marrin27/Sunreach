# Feed Contract

Toda vista que renderice `FeedItemList` debe crear un adapter local y pasar
`feedBehaviorContract`.

El adapter declara:
- `mode`: `routed` si la URL gobierna detalle/media; `embedded` si la vista usa preview local.
- `entityType`: `news` u `opinion`.
- `scopeResolver` o `routeContext` si la entidad vive bajo perfil o foro.
- `onOpenDetail`, `onOpenMedia`, `onOpenProfile` y, si aplica, `onOpenAction`.
- `originPath`/`returnTo` cuando la vista debe volver al listado original.

Reglas:
- Click en media siempre se resuelve como `OPEN_MEDIA`.
- Click en card se resuelve como `OPEN_DETAIL`, salvo adapters embedded que declaren otra accion local.
- Click en avatar se resuelve como `OPEN_PROFILE`.
- Botones internos y enlaces no abren detalle.
- Las rutas de detalle/media se construyen con `FeedRouteService`.
- `FeedBehaviorContract` es la unica superficie semantica para card, media, perfil y acciones.
- Las aperturas externas routed deben construir su destino con `FeedRouteService`: detail path, media path, scope y `returnTo`/`originPath`.
- La vista destino debe hidratar detalle/media desde la URL. Si una vista necesita `selectedNewsId`, `selectedOpinionId` u otro estado local, ese estado debe ser fallback o UI local.
- Si una nueva vista necesita comportamiento especial, crear un adapter propio o una factory pequena que devuelva `FeedBehaviorContract`. No anadir flags sueltos ni rutas manuales en la vista.

## Estado de adaptadores

| Vista | Estado | Justificacion |
|-------|--------|---------------|
| History | Adapter routed | Clicks internos via HistoryFeedAdapter; apertura externa via openFeedDetail routed |
| TrendDetail | Adapter routed | Clicks internos via TrendDetailFeedAdapter y conserva `originPath` de la tendencia |
| Home | Adapter routed | Clicks internos via HomeFeedAdapter; apertura externa via openFeedDetail routed |
| Lists/ListDetail | Adapter routed | ListDetailFeedAdapter maneja card/media; apertura externa via openFeedDetail routed |
| Forums | Adapter routed | `feedNavigationContract` deriva routeContext de foro desde metadata de entidad mientras activeSection es Foros |
| Profile | Adapter routed | Clicks internos via ProfileFeedAdapter; apertura externa via openFeedDetail routed |
| SearchResults | Adapter routed | Clicks internos via SearchResultsFeedAdapter; apertura externa via openFeedDetail routed |
| AddNewsToList | Adapter embedded | Preview local via onPreviewNews en AddNewsToListFeedAdapter |
