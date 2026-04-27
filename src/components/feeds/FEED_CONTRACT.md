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
