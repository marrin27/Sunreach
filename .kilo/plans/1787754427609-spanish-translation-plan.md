# Plan: Traducción de Contenido en Español

## Estado Actual

### Completado
- Todos los archivos de test (`*.test.js`, `*.test.jsx`) han sido traducidos
- Fallbacks i18n en `ProfileHeader.jsx` traducidos:
  - `"Ver banner en grande"` → `"View banner in large"`
  - `` `Ver avatar de ${name}` `` → `` `View avatar of ${name}` ``
  - `` `Seguir a ${name}` `` → `` `Follow ${name}` ``
- Fallbacks i18n en `useProfileDetailActions.js` traducidos:
  - `` `Avatar de ${name}` `` → `` `Avatar of ${name}` ``
  - `"Imagen de cabecera del perfil"` → `"Profile header image"`
- Fallbacks i18n adicionales traducidos en múltiples archivos:
  - `useProfileDerivedData.js`: `"este perfil"` → `"This profile"`, `"perfil"` → `"profile"`
  - `ProfileHeader.jsx`: `` `Unfollow a ${name}` `` → `` `Unfollow ${name}` ``
  - `Profile.page.jsx`: `` `Unfollow a ${name}` `` → `` `Unfollow ${name}` ``
  - `ProfileHeaderBar.jsx`: `"Buscar en el perfil"` → `"Search in profile"`, `"Volver a la vista anterior"` → `"Back to previous view"`
  - `ProfileAside.jsx`: `"Tendencias"` → `"Trends"`
  - `ProfileUnavailableState.jsx`: Mixed Spanish/English fallback → `"The link may be incorrect, or the account may no longer exist."`
  - `useProfileTimelineController.js`: `Lista ... quitada de guardadas` → `List ... removed from saved`, `guardada` → `saved`
- Todos los archivos de test traducidos:
  - `FeedItemCard.contract.test.jsx`: `/abrir perfil/i` → `/open profile/i`, `"Mi Perfil"` → `"My Profile"`, `"micuenta"` → `"myaccount"`
  - `news.media.contract.test.jsx`: "Ana Pérez" preservado (nombre de persona)
  - `useFeedDetailComments.test.jsx`: `"Respuesta base"` → `"Base reply"`, `"Respuesta local"` → `"Local reply"`
  - `feedPaginationApi.test.js`: `"Respuesta"` → `"Reply"`
  - `followingRepository.test.js`: Error message → `"Invalid followed users response"`
  - `profile.api.test.js`: Error message → `"Invalid user profile response"`
  - `home.api.test.js`: Error message → `"Invalid feeds response"`, `"Foro Bilbao"` → `"Bilbao Forum"`, `"@CuentaLocal"` → `"@localaccount"`
  - `HistoryFeedAdapter.test.js`: `"historial-news-1"` → `"history-news-1"`, `"historial-media-1"` → `"history-media-1"`
  - `viewPaths.test.js` y `feedRouteService`: IDs `"historial-*"` → `"history-*"`
  - `useHomeFeedState.test.jsx`: `"Fuente No Seguida"` → `"Unfollowed Source"`, `"@FuenteNoSeguida"` → `"@unfollowedSource"`, `"Noticia de una fuente no seguida"` → `"News from an unfollowed source"`
  - `FeedItemList.layout.test.jsx`: `"Cargando noticias..."` → `"Loading news..."`
  - `feedReactionsApi.test.js`: Error message → `"Could not resolve public feed route."`
- Mensajes de error en APIs traducidos:
  - `apiRepository.js`: `"La respuesta de la API no es valida"` → `"Invalid API response"`
  - `httpClient.js`: `"La respuesta de refresh no es valida"` → `"Invalid refresh response"`
  - `feedDetailApi.js`: `"La respuesta de detalle de feed no es valida"` → `"Invalid feed detail response"`
  - `feedReactionsApi.js`: `"No se pudo resolver la ruta publica del feed."` → `"Could not resolve public feed route."`
  - `following.repository.js`: `"La respuesta de usuarios seguidos no es valida"` → `"Invalid followed users response"`
  - `home.api.js`: `"La respuesta de feeds no es valida"` → `"Invalid feeds response"`
  - `profile.api.js`: `"La respuesta de user profile no es valida"` → `"Invalid user profile response"`
- Componentes UI traducidos (modales, botones, etc.):
  - `EntityEditorModal.jsx`: `"Guardar cambios"` → `"Save changes"`, `"Cerrar"` → `"Close"`, `"Cerrar editor"` → `"Close editor"`
  - `FeedComposerEntryEditor.jsx`: `"Guardar"` → `"Save"`
  - `FeedComposerModalShell.jsx`: `"Cerrar"` → `"Close"`
  - `MediaCropModal.jsx`: `"Cerrar"` → `"Close"` (3 ocurrencias)
  - `ConfirmationDialog.jsx`: `"Confirmar"` → `"Confirm"`, `"Cerrar"` → `"Close"`
  - `TagChip.jsx`: `"Eliminar elemento"` → `"Remove item"`, `"Guardar"` → `"Save"`
  - `FeedComposerMediaGrid.jsx`: `"Seleccionar recorte"` → `"Select crop"` (2 ocurrencias)
- Componentes de feeds traducidos:
  - `commentRenderers.jsx`: `"Abrir perfil de"` → `"Open profile of"` (2 ocurrencias)
  - `FeedComments.jsx` y `FeedDetailMeta.jsx`: `"Viendo respuestas de"` → `"Viewing replies from"`, `'Cerrar hilo'` → `'Close thread'`, template literals
  - `FeedCommentComposer.jsx`: `"Avatar de {{name}}"` → `"Avatar of {{name}}"`, `"perfil"` → `"profile"`
  - `FeedCommentThread.jsx`: `"la cuenta"` → `"the account"`, `"Abrir perfil de"` → `"Open profile of"`
  - `FeedDetailPanel.jsx`: `"Perfil"` → `"Profile"`
  - `FeedDetailAside.jsx`: `"Tendencias"` → `"Trends"`, `"Seguir"` → `"Follow"`
  - `FeedDetailCommentComposer.jsx`: `"Avatar de {{name}}"` → `"Avatar of {{name}}"`, `"perfil"` → `"profile"`
  - `FeedDetailMiniSection.jsx`: `"Abrir imagen ampliada"` → `"Open enlarged image"`, `"la cuenta"` → `"the account"`
  - `FeedItemCard.jsx`: `"Abrir perfil de"` → `"Open profile of"`
  - `FeedItemBody.jsx`: `"Abrir imagen ampliada"` → `"Open enlarged image"`
  - `FeedItemMediaGrid.jsx`: `"Abrir imagen ampliada"` → `"Open enlarged image"`
  - `FeedMediaViewer.jsx`: `"Cerrar visor"` → `"Close viewer"`, `"Ocultar comments"` → `"Hide comments"`, `"Mostrar comments"` → `"Show comments"`, `"Siguiente"` → `"Next"`
  - `FeedVideoPlayer.jsx`: `"Cerrar visor"` → `"Close viewer"`, `"Ampliar video"` → `"Expand video"`, `"Abrir video"` → `"Open video"`
  - `FollowingUsersSection.jsx`: `"Seguir a"` → `"Follow"`, `"Unfollow a"` → `"Unfollow"`
  - `HistoryPeoplePanel.jsx`: `"Abrir perfil de"` → `"Open profile of"`, `"Seguir"` → `"Follow"`
  - `HomeAside.jsx`: `"Tendencias del vecindario"` → `"Neighborhood trends"`, `"Ver todas"` → `"View all"`
  - `ListDetail.page.jsx`: Unicode-escaped Spanish fallback → `"This list doesn't have a description yet."`
  - `ListDetailNews.jsx`: `"Ver mas tarde"` → `"Read later"`
  - `ExploreAside.jsx`, `SearchResultsAside.jsx`, `TrendDetailAside.jsx`, `ForumsAside.jsx`: `"Ver todas las recomendaciones"` → `"View all recommendations"`
  - `PeopleResultsList.jsx`: `"Abrir perfil de"` → `"Open profile of"`, `"Seguir"` → `"Follow"`
  - `ForumDetailInfoPanel.jsx`: `"Activar notificaciones del forum"` → `"Enable forum notifications"`, `"Opciones del forum"` → `"Forum options"`
  - `ForumDetailMembersPanel.jsx`: `"Opciones de {{name}}"` → `"Options for {{name}}"`
  - `ForumDetailHeader.jsx`: `"Volver a forums"` → `"Back to forums"`
  - `ForumDetail.page.jsx`: `"Volver a comunicaciones"` → `"Back to communications"`
  - `OpinionDetailPanel.jsx`: `"Seleccionar postura"` → `"Select stance"`
  - `buildOpinionAfterNews.jsx`: `"Preguntas y respuestas"` → `"Questions and answers"`
  - `pollState.js`: `"Respuesta multiple"` → `"Multiple choice"`, `"Respuesta unica"` → `"Single choice"`
  - `ReplyModal.jsx`: All Spanish fallbacks translated (close, avatar, profile aria, clear stance)
  - `FeedItemList.jsx`: `"Cargando contenido..."` → `"Loading content..."`, `"No hay contenido disponible."` → `"No content available."`
  - `searchSuggestionQuickActions.js`: `'Buscar "{query}"'` → `'Search for "{query}"'`
  - `explore.trends.js`: `"la tendencia"` → `"the trend"`
  - `home.selectors.js`: `"Cuenta"` → `"Account"`
  - `normalizers.js`: `"Alinear las fuentes antes de publicar."` → `"Align sources before posting."`
  - `FeedDetailPanel.jsx`: `"Perfil"` → `"Profile"`
  - `signup.api.js`: Comment translated
  - `BrowserRouteHost.jsx`: Comment translated
- Scripts temporales `.cjs` eliminados

### Fuera de Alcance (NO traducir)
- Archivos `src/i18n/locales/**` - Contenido de localización
- Nombres de persona como "Ana Pérez" en tests
- `JOINED_MONTH_INDEX` en `profileHeaderModel.js` - Parser de datos almacenados en español
- Regex `[a-záéíóúñ]+` en `profileHeaderModel.js` - Matches de datos en español
- `"perfil"` en `BrowserRouteHost.jsx:23` - Alias de ruta URL (compatibilidad con URLs en español)
- `"recientes"` como identificador interno de estado en `feedDetailConstants.js`, `useFeedDetailComments.js`, `useFeedDetailController.js`, `addNewsToList.tabs.js` - Usado como key/ID interno y property name en objetos
- `"popular"` como valor interno en `ListDetail.page.jsx` - No user-facing
- IDs de test como `"lista-1"`, `"ver-mas-tarde"` - Identificadores internos
- Manejos de usuario como `@tu_redaccion`, `@radardeportivo` - Contenido dinámico
- `"Foro Bilbao"` - Nombre de foro (proper noun) en datos de test

## Verificación Final

Búsqueda exhaustiva de contenido en español (con y sin acentos) en:
- Archivos `.js` y `.jsx` fuera de `src/i18n/locales/**`
- Archivos de test (`__tests__/`, `*.test.*`, `*.contract.*`)

**Resultado**: No queda contenido en español fuera de los casos apropadamente excluidos (i18n, nombres propios, IDs internos, aliases de ruta).

## Conclusión

La traducción está completa. Todo el contenido estático en español ha sido traducido al inglés, respetando las restricciones de no modificar archivos i18n ni nombres propios.
