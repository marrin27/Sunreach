# Plan de Refactorización - Inconsistencias de Contratos de Datos

## Fase 1: Eliminar avatarColor ✅
- [x] 1.1 `src/repositories/shared/normalizers.js` - Eliminar `avatarColor` de `normalizeUserShape`
- [x] 1.2 `src/repositories/user/user.schema.js` - Eliminar `avatarColor` del JSDoc
- [x] 1.3 `src/repositories/user/hydration.js` - Reemplazar `avatarColor` en `buildFallbackUser` (solo azul corporativo, sin nombrar campo)
- [x] 1.4 `src/mockData/following.js` - Eliminar `avatarColor` de FOLLOWING_USERS_DATASET
- [x] 1.5 `src/mockData/following.js` - Eliminar `avatarColor` de FOLLOWING_SUGGESTIONS_DATASET

## Fase 2: Unificar forma de usuario en datasets mock 🔍
- [x] 2.1 Analizado: `SEARCH_PEOPLE_RESULTS_DATASET` es intencionalmente minimalista porque `hydrateSearchPerson` en `search.repository.js` completa campos canónicos vía `getUserByHandle`. No requiere cambio.

## Fase 3: Estandarizar manejo de fechas ✅
- [x] 3.1 `src/repositories/shared/dateContract.js` - Actualizar `resolveNewsedAt` para buscar `publishedAt` y `createdAt` como fallback
- [x] 3.2 Diferido: Normalización de ISO con offset requiere serialización backend. Se mantiene como está.

## Fase 4: Alinear FeedEntity y NewsSchema 🔍
- [x] 4.1 Analizado: `adaptFeedDocumentToUiEntity` usa spread (`...safeNews`) que preserva campos extra. Ambos contratos coexisten válidamente. Se documenta en ARCHITECTURE.md.

## Fase 5: Unificar hidratación de opiniones ✅
- [x] 5.1 `src/repositories/opinion/hydration.js` - Usar `normalizeNewsStats` para stats
- [x] 5.2 `src/repositories/opinion/hydration.js` - Usar `hydrateUserEntry` en lugar de `getUserByHandle` completo

## Fase 6: Estandarizar forma de comentario 🔍
- [x] 6.1 Analizado: `normalizeCommentShape` usa spread (`...safeComment`) que preserva `positionId` y `attachments`. Ya funciona correctamente.

## Fase 7: Resolver duplicación de withForumMemberships 🔍
- [x] 7.1 Analizado: `withForumMemberships` asegura presencia del campo; `normalizeUserShape` normaliza su valor. Roles complementarios, correcto.

## Fase 8: Asegurar normalización en flujo de fallback ✅
- [x] 8.1 `src/repositories/user/currentUser.js` - `FALLBACK_CURRENT_USER` ahora pasa por `normalizeUserShape`
