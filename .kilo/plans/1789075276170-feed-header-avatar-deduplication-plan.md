# Unificación del contrato header/avatar de feeds

## Objetivo

Hacer que news y opinion compartan el mismo contrato `styles.headerClasses`/`styles.avatarClasses` en card y detail, eliminar el fallback de `FeedDetailSection` y dejar la reimplementación de media grids fuera de esta ronda.

## Hechos verificados

- `FeedDetailPanel.jsx:256-257` ya propaga `resolvedConfig.styles.headerClasses` y `resolvedConfig.styles.avatarClasses` hacia `FeedDetailContentComposer`.
- `FeedDetailContentComposer.jsx:70-71` ya propaga ambos contratos a `FeedDetailSection`.
- `FeedDetailSection.jsx:187-188` todavía usa `FALLBACK_HEADER_CLASSES`/`FALLBACK_AVATAR_CLASSES` cuando no recibe clases.
- `newsFeedAdapter.jsx:74-90` ya expone `headerClasses` y `avatarClasses` para news.
- `opinionFeedAdapter.jsx:99-128` expone `headerClasses`, pero no `avatarClasses`; `renderAvatar` duplica literalmente las clases del avatar en `opinionFeedAdapter.jsx:150-158`.
- `opinionDetailConfig.js:33-65` no expone `styles`, por lo que opinion detail recibe actualmente los fallback.
- `FeedDetailMiniMediaGrid` (`FeedDetailSection.jsx:50-155`) y `FeedItemMediaGrid` son implementaciones distintas. Quedan fuera del alcance y deben quedar registradas como deuda técnica.
- Hay cambios sin commit en varios archivos de feeds. La implementación debe revisar el diff existente y construir sobre él sin sobrescribir cambios ajenos.

## Cambios previstos

1. Crear un contrato compartido ligero para header/avatar, por ejemplo `src/components/feeds/feedCard/feedStyleContract.js`, que exporte `headerClasses` y `avatarClasses` desde `FeedItemCard.module.css`. No incluir media classes en este cambio.
2. Hacer que `createNewsCardConfig` use ese contrato compartido sin cambiar su comportamiento visible.
3. Hacer que `useOpinionCardConfig`:
   - añada `styles.avatarClasses` con la misma forma y valores que news;
   - haga que `renderAvatar` consuma ese contrato compartido en lugar de repetir los tres nombres de clase.
4. Hacer que `buildOpinionDetailConfig` exponga `styles: { headerClasses, avatarClasses }` desde el mismo contrato compartido, de forma que `FeedDetailPanel` reciba las clases de opinion detail sin una segunda definición.
5. Eliminar de `FeedDetailSection`:
   - `FALLBACK_HEADER_CLASSES` y `FALLBACK_AVATAR_CLASSES`;
   - los valores por defecto de `headerClasses` y `avatarClasses`;
   - las reglas CSS de header/avatar que queden sin uso.
   Mantener intactas las reglas de layout, texto, acciones y media del detail. Actualizar la documentación existente para describir el contrato como obligatorio, no como opcional.
6. Reforzar la validación del contrato en desarrollo: incluir las tres claves de `avatarClasses` (`avatarClassName`, `avatarImageClassName`, `avatarInitialsClassName`) en la validación existente de `FeedItemCard`, o añadir una validación equivalente en el punto compartido. No dejar un fallback silencioso.
7. Añadir o ampliar pruebas para cubrir:
   - `buildOpinionDetailConfig` expone exactamente el mismo contrato header/avatar compartido y conserva sus panel props;
   - `useOpinionCardConfig` expone `avatarClasses` y su `renderAvatar` lo utiliza;
   - el config de opinion llega a `FeedDetailSection` a través de `FeedDetailPanel`/`FeedDetailContentComposer`;
   - news mantiene su contrato actual;
   - no aparecen referencias a los fallback ni clases mini de header/avatar tras el cleanup.
8. Validar visualmente el header de opinion detail. Los fallback mini y las clases de card no son aliases idénticos: difieren, entre otros detalles, en `flex`/layout. La ausencia de regresión visual debe comprobarse explícitamente antes de cerrar el cambio.

## Fuera de alcance

- No modificar `FeedDetailMiniMediaGrid.jsx`.
- No modificar `FeedItemMediaGrid.jsx` ni unificar todavía las dos reimplementaciones de media.
- No tocar cambios no relacionados del working tree.

## Criterios de aceptación

- News card, news detail, opinion card y opinion detail usan el mismo contrato header/avatar compartido.
- `avatarClasses` tiene las tres claves requeridas por `renderFeedAvatar` en news y opinion.
- Opinion detail ya no depende de `FALLBACK_HEADER_CLASSES`/`FALLBACK_AVATAR_CLASSES`.
- La eliminación del fallback no introduce un fallback silencioso para configs incompletas.
- `npm run lint`, la suite relevante de `npm test` y `npm run build` pasan.
- La deuda de media grids queda documentada en el plan/seguimiento, pero sin cambios en esta ronda.
