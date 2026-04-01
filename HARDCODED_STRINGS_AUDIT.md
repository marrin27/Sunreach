# Hardcoded Text Strings Audit
**Generated:** 2026-04-01  
**Focus:** User-facing text NOT using i18n `t()` function

---

## Summary
Found **33+ hardcoded user-facing text strings** across the codebase that should be externalized to i18n. These strings are in:
- `placeholder` attributes
- Button/link text
- Modal titles and descriptions
- aria-labels and tooltips
- Error messages
- Visible text in spans and paragraphs
- Confirmation dialogs

---

## Critical Issues (High Priority)

### 1. Placeholder Text - NOT using t()

| File | Line | Type | Text | Suggested Key |
|------|------|------|------|----------------|
| [components/uiUtils/ExploreSearchBar/ExploreSearchBar.jsx](components/uiUtils/ExploreSearchBar/ExploreSearchBar.jsx#L79) | 79 | placeholder | "Buscar noticias" | `ui.search.placeholderNews` |
| [components/feeds/replyModal/ReplyModal.jsx](components/feeds/replyModal/ReplyModal.jsx#L305) | 305 | placeholder | "Otra" | `feed.pollOptions.other` |
| [interfaces/Login/Login.page.jsx](interfaces/Login/Login.page.jsx#L140) | 140 | placeholder | "tu@correo.com" | `login.emailPlaceholder` |
| [interfaces/Login/Login.page.jsx](interfaces/Login/Login.page.jsx#L157) | 157 | placeholder | "********" | `login.passwordPlaceholder` |
| [components/feeds/opinion/detailPanel/OpinionDetailPanel.jsx](components/feeds/opinion/detailPanel/OpinionDetailPanel.jsx#L162) | 162 | placeholder | "Otra" | `feed.pollOptions.other` |
| [components/feeds/detailPanel/parts/FeedDetailDiscussionToolbar/FeedDetailDiscussionToolbar.jsx](components/feeds/detailPanel/parts/FeedDetailDiscussionToolbar/FeedDetailDiscussionToolbar.jsx#L72) | 72 | placeholder | "https://" | `ui.url.placeholder` |
| [components/feeds/comments/FeedItemComments.jsx](components/feeds/comments/FeedItemComments.jsx#L330) | 330 | placeholder | "Responder a este comentario..." | `comments.replyPlaceholder` |

---

### 2. aria-labels / Accessibility Labels - NOT using t()

| File | Line | Type | Text | Suggested Key |
|------|------|------|------|----------------|
| [interfaces/History/parts/HistoryTabs/HistoryTabs.jsx](interfaces/History/parts/HistoryTabs/HistoryTabs.jsx#L6) | 6 | aria-label | "Categorías del historial" | `history.categoryTabsLabel` |
| [interfaces/Notifications/parts/NotificationsTabs/NotificationsTabs.jsx](interfaces/Notifications/parts/NotificationsTabs/NotificationsTabs.jsx#L9) | 9 | aria-label | "Categorías de notificaciones" | `notifications.categoryTabsLabel` |
| [interfaces/Notifications/parts/NotificationsList/NotificationsList.jsx](interfaces/Notifications/parts/NotificationsList/NotificationsList.jsx#L70) | 70 | aria-label | "Listado de notificaciones" | `notifications.listLabel` |
| [interfaces/Notifications/Notifications.page.jsx](interfaces/Notifications/Notifications.page.jsx#L51) | 51 | aria-label | "Notificaciones" | `notifications.mainSectionLabel` |
| [interfaces/History/History.page.jsx](interfaces/History/History.page.jsx#L63) | 63 | aria-label | "Actividad reciente" | `history.mainSectionLabel` |
| [interfaces/History/History.page.jsx](interfaces/History/History.page.jsx#L88) | 88 | aria-label | "Historial de publicaciones" | `history.newsHistoryLabel` |
| [interfaces/History/History.page.jsx](interfaces/History/History.page.jsx#L105) | 105 | aria-label | "Perfiles seguidos recientemente" | `history.followedProfilesLabel` |
| [interfaces/History/History.page.jsx](interfaces/History/History.page.jsx#L119) | 119 | aria-label | "Historial de directos" | `history.directsHistoryLabel` |
| [interfaces/Lists/Lists.page.jsx](interfaces/Lists/Lists.page.jsx#L45) | 45 | aria-label | "Añadir noticias a una lista" | `lists.addNewsMainSectionLabel` |
| [interfaces/Lists/Lists.page.jsx](interfaces/Lists/Lists.page.jsx#L66) | 66 | aria-label | "Listas guardadas" | `lists.savedListsMainSectionLabel` |
| [interfaces/Forums/Forums.page.jsx](interfaces/Forums/Forums.page.jsx#L19) | 19 | aria-label | "Foros" | `forums.mainSectionLabel` |
| [interfaces/Forums/Forums.page.jsx](interfaces/Forums/Forums.page.jsx#L37) | 37 | aria-label | "Normas del foro" | `forums.rulesCardLabel` |
| [interfaces/Explore/TrendDetail/TrendDetail.page.jsx](interfaces/Explore/TrendDetail/TrendDetail.page.jsx#L103) | 103 | aria-label | "Publicaciones vinculadas a la tendencia" | `explore.trendRelatedPostsLabel` |
| [interfaces/Home/Home.page.jsx](interfaces/Home/Home.page.jsx#L114) | 114 | aria-label | "Noticias más recientes" | `home.feedSectionLabel` |
| [interfaces/Home/Home.page.jsx](interfaces/Home/Home.page.jsx#L135) | 135 | aria-label | "Abrir compositor de noticias" | `composer.openLabel` |
| [interfaces/Explore/Explore.page.jsx](interfaces/Explore/Explore.page.jsx#L222) | 222 | aria-label | "Descubrimiento" | `explore.mainFeedLabel` |
| [interfaces/Explore/Explore.page.jsx](interfaces/Explore/Explore.page.jsx#L270) | 270 | aria-label | "Temas destacados" | `explore.trendsSectionLabel` |
| [components/uiUtils/ExploreSearchBar/ExploreSearchBar.jsx](components/uiUtils/ExploreSearchBar/ExploreSearchBar.jsx#L80) | 80 | aria-label | "Buscar noticias" | `ui.search.labelNews` |
| [components/modals/NewsComposerModal/parts/NewsComposerMediaGrid/NewsComposerMediaGrid.jsx](components/modals/NewsComposerModal/parts/NewsComposerMediaGrid/NewsComposerMediaGrid.jsx#L44) | 44 | aria-label | "Seleccionar recorte" | `composer.selectCropLabel` |
| [components/modals/NewsComposerModal/parts/NewsComposerMediaGrid/NewsComposerMediaGrid.jsx](components/modals/NewsComposerModal/parts/NewsComposerMediaGrid/NewsComposerMediaGrid.jsx#L55) | 55 | aria-label | "Quitar archivo" | `composer.removeFileLabel` |
| [components/modals/NewsComposerModal/parts/NewsComposerLinkList/NewsComposerLinkList.jsx](components/modals/NewsComposerModal/parts/NewsComposerLinkList/NewsComposerLinkList.jsx#L23) | 23 | aria-label | "Quitar enlace" | `composer.removeLinkLabel` |
| [components/modals/MediaCropModal/MediaCropModal.jsx](components/modals/MediaCropModal/MediaCropModal.jsx#L437) | 437 | aria-label | "Restablecer recorte" | `media.resetCropLabel` |
| [components/modals/MediaCropModal/MediaCropModal.jsx](components/modals/MediaCropModal/MediaCropModal.jsx#L452) | 452 | aria-label | "Zoom de la imagen" | `media.zoomLabel` |
| [components/feeds/shared/FeedCommunityNote.jsx](components/feeds/shared/FeedCommunityNote.jsx#L120) | 120 | aria-label | "Nota de la comunidad" | `feed.communityNoteLabel` |
| [components/feeds/replyModal/ReplyModal.jsx](components/feeds/replyModal/ReplyModal.jsx#L116) | 116 | aria-label | "Responder publicación" | `feed.replyModalLabel` |
| [components/feeds/replyModal/ReplyModal.jsx](components/feeds/replyModal/ReplyModal.jsx#L130) | 130 | aria-label | "Publicación original" | `feed.originalPostLabel` |
| [components/feeds/replyModal/ReplyModal.jsx](components/feeds/replyModal/ReplyModal.jsx#L161) | 161 | aria-label | "Compositor de respuesta" | `feed.replyComposerLabel` |
| [components/feeds/media/FeedVideoPlayer.jsx](components/feeds/media/FeedVideoPlayer.jsx#L528) | 528 | aria-label | "Abrir video" | `media.openVideoLabel` |
| [components/feeds/media/FeedMediaViewer.jsx](components/feeds/media/FeedMediaViewer.jsx#L290) | 290 | aria-label | "Visor multimedia de la publicación" | `media.viewerLabel` |
| [components/feeds/detailPanel/parts/FeedDetailMiniNewsSection/FeedDetailMiniNewsSection.jsx](components/feeds/detailPanel/parts/FeedDetailMiniNewsSection/FeedDetailMiniNewsSection.jsx#L57) | 57 | aria-label | "Abrir imagen ampliada" | `media.openEnlargedLabel` |
| [components/feeds/actions/FeedItemActionsBar.jsx](components/feeds/actions/FeedItemActionsBar.jsx#L357) | 357 | aria-label | "Editar noticia" | `feed.editPostLabel` |
| [components/feeds/actions/FeedItemActionsBar.jsx](components/feeds/actions/FeedItemActionsBar.jsx#L386) | 386 | aria-label | "Guardar en listas" | `lists.savePostLabel` |

---

### 3. Title Attributes (Tooltips) - NOT using t()

| File | Line | Type | Text | Suggested Key |
|------|------|------|------|----------------|
| [interfaces/Profile/parts/ProfileAsideRail/ProfileAsideRail.jsx](interfaces/Profile/parts/ProfileAsideRail/ProfileAsideRail.jsx#L24) | 24 | title | "Tendencias" | `aside.trendsTitle` |
| [interfaces/Profile/parts/ProfileAsideRail/ProfileAsideRail.jsx](interfaces/Profile/parts/ProfileAsideRail/ProfileAsideRail.jsx#L30) | 30 | title | "Perfiles relacionados" | `aside.relatedProfilesTitle` |
| [interfaces/Lists/parts/ListsAside/ListsAside.jsx](interfaces/Lists/parts/ListsAside/ListsAside.jsx#L27) | 27 | title | "Fuentes que alimentan tus listas" | `lists.sourcesThatFeedListsTitle` |
| [interfaces/Notifications/parts/NotificationsAside/NotificationsAside.jsx](interfaces/Notifications/parts/NotificationsAside/NotificationsAside.jsx#L17) | 17 | title | "Tendencias que sigues" | `notifications.followedTrendsTitle` |
| [interfaces/Notifications/parts/NotificationsAside/NotificationsAside.jsx](interfaces/Notifications/parts/NotificationsAside/NotificationsAside.jsx#L23) | 23 | title | "Fuentes que te mantienen al día" | `notifications.sourcesTitle` |
| [interfaces/Forums/Forums.page.jsx](interfaces/Forums/Forums.page.jsx#L48) | 48 | title | "Tendencias" | `forums.trendsTitle` |
| [interfaces/Forums/Forums.page.jsx](interfaces/Forums/Forums.page.jsx#L50) | 50 | title | "Fuentes destacadas" | `forums.featuredSourcesTitle` |
| [interfaces/Home/Home.page.jsx](interfaces/Home/Home.page.jsx#L218) | 218 | title | "Tendencias del vecindario" | `home.neighborhoodTrendsTitle` |
| [interfaces/Home/Home.page.jsx](interfaces/Home/Home.page.jsx#L224) | 224 | title | "Fuentes destacadas" | `home.featuredSourcesTitle` |
| [interfaces/Following/parts/FollowingAside/FollowingAside.jsx](interfaces/Following/parts/FollowingAside/FollowingAside.jsx#L16) | 16 | title | "Tendencias relacionadas" | `following.relatedTrendsTitle` |
| [interfaces/Explore/TrendDetail/TrendDetail.page.jsx](interfaces/Explore/TrendDetail/TrendDetail.page.jsx#L132) | 132 | title | "Noticia" | `explore.newsTitle` |
| [interfaces/Explore/TrendDetail/TrendDetail.page.jsx](interfaces/Explore/TrendDetail/TrendDetail.page.jsx#L151) | 151 | title | "Fuentes destacadas" | `explore.featuredSourcesTitle` |
| [interfaces/History/History.page.jsx](interfaces/History/History.page.jsx#L138) | 138 | title | "Tendencias que sigues" | `history.followedTrendsTitle` |
| [interfaces/History/History.page.jsx](interfaces/History/History.page.jsx#L145) | 145 | title | "Fuentes que te mantienen al día" | `history.sourcesTitle` |
| [interfaces/Explore/Explore.page.jsx](interfaces/Explore/Explore.page.jsx#L370) | 370 | title | "Fuentes destacadas" | `explore.featuredSourcesTitle` |
| [components/modals/NewsComposerModal/parts/NewsComposerMediaGrid/NewsComposerMediaGrid.jsx](components/modals/NewsComposerModal/parts/NewsComposerMediaGrid/NewsComposerMediaGrid.jsx#L45) | 45 | title | "Seleccionar recorte" | `composer.selectCropLabel` |
| [components/modals/MediaCropModal/MediaCropModal.jsx](components/modals/MediaCropModal/MediaCropModal.jsx#L436) | 436 | title | "Restablecer recorte" | `media.resetCropLabel` |
| [components/modals/MediaCropModal/MediaCropModal.jsx](components/modals/MediaCropModal/MediaCropModal.jsx#L471) | 471 | title | "Descartar ajustes" | `media.discardChangesLabel` |
| [components/feeds/media/FeedVideoPlayer.jsx](components/feeds/media/FeedVideoPlayer.jsx#L632) | 632 | title | "Configuración" | `media.settingsLabel` |
| [interfaces/Explore/SearchResults/SearchResults.page.jsx](interfaces/Explore/SearchResults/SearchResults.page.jsx#L309) | 309 | title | "Fuentes destacadas" | `search.featuredSourcesTitle` |
| [components/feeds/actions/FeedItemActionsBar.jsx](components/feeds/actions/FeedItemActionsBar.jsx#L358) | 358 | title | "Editar noticia" | `feed.editPostLabel` |
| [components/feeds/actions/FeedItemActionsBar.jsx](components/feeds/actions/FeedItemActionsBar.jsx#L372) | 372 | title | "Añadir aportacion" | `feed.addContributionLabel` |
| [components/feeds/actions/FeedItemActionsBar.jsx](components/feeds/actions/FeedItemActionsBar.jsx#L446) | 446 | title | "Crear lista" | `lists.createNewListLabel` |
| [components/feeds/detailPanel/FeedDetailPanel.jsx](components/feeds/detailPanel/FeedDetailPanel.jsx#L167) | 167 | title | "Me gusta" | `feed.likeButtonLabel` |
| [components/feeds/detailPanel/FeedDetailPanel.jsx](components/feeds/detailPanel/FeedDetailPanel.jsx#L176) | 176 | title | "No me gusta" | `feed.dislikeButtonLabel` |
| [components/feeds/detailPanel/FeedDetailPanel.jsx](components/feeds/detailPanel/FeedDetailPanel.jsx#L361) | 361 | title | "Tendencias" | `feed.trendsTitle` |
| [components/feeds/detailPanel/FeedDetailPanel.jsx](components/feeds/detailPanel/FeedDetailPanel.jsx#L367) | 367 | title | "Fuentes destacadas" | `feed.featuredSourcesTitle` |

---

### 4. Direct Button/Span Text - NOT using t()

| File | Line | Type | Text | Suggested Key |
|------|------|------|------|----------------|
| [components/feeds/detailPanel/parts/FeedDetailDiscussionToolbar/FeedDetailDiscussionToolbar.jsx](components/feeds/detailPanel/parts/FeedDetailDiscussionToolbar/FeedDetailDiscussionToolbar.jsx#L74) | 74 | button text | "Cancelar" | `buttons.cancel` |
| [components/feeds/detailPanel/parts/FeedDetailDiscussionToolbar/FeedDetailDiscussionToolbar.jsx](components/feeds/detailPanel/parts/FeedDetailDiscussionToolbar/FeedDetailDiscussionToolbar.jsx#L75) | 75 | button text | "Añadir" | `buttons.add` |
| [components/feeds/shared/FeedCommunityNote.jsx](components/feeds/shared/FeedCommunityNote.jsx#L123) | 123 | visible text | "Los lectores añadieron contexto" | `feed.communityNoteLabel` |
| [components/feeds/replyModal/ReplyModal.jsx](components/feeds/replyModal/ReplyModal.jsx#L184) | 184 | visible text (label) | "Comentario" | `feed.replyTypeComment` |
| [components/feeds/replyModal/ReplyModal.jsx](components/feeds/replyModal/ReplyModal.jsx#L193) | 193 | visible text (label) | "Aportación" | `feed.replyTypeContribution` |
| [components/modals/NewsComposerModal/parts/NewsComposerPollOptions/NewsComposerPollOptions.jsx](components/modals/NewsComposerModal/parts/NewsComposerPollOptions/NewsComposerPollOptions.jsx#L93) | 93 | button text | "Añadir opción" | `composer.addOptionLabel` |

---

### 5. Component Default Labels - Hardcoded Props

| File | Line | Type | Text | Suggested Key |
|------|------|------|------|----------------|
| [components/uiUtils/TagChip/TagChip.jsx](components/uiUtils/TagChip/TagChip.jsx#L156) | 156 | prop default | "Guardar" | `buttons.save` |
| [components/uiUtils/TagChip/TagChip.jsx](components/uiUtils/TagChip/TagChip.jsx#L157) | 157 | prop default | "Cancelar" | `buttons.cancel` |
| [components/uiUtils/TagChip/TagChip.jsx](components/uiUtils/TagChip/TagChip.jsx#L158) | 158 | prop default | "Eliminar elemento" | `buttons.removeItem` |
| [components/uiUtils/ConfirmationDialog/ConfirmationDialog.jsx](components/uiUtils/ConfirmationDialog/ConfirmationDialog.jsx#L10) | 10 | prop default | "Confirmar" | `buttons.confirm` |
| [components/uiUtils/ConfirmationDialog/ConfirmationDialog.jsx](components/uiUtils/ConfirmationDialog/ConfirmationDialog.jsx#L11) | 11 | prop default | "Cancelar" | `buttons.cancel` |
| [components/uiUtils/ConfirmationDialog/ConfirmationDialog.jsx](components/uiUtils/ConfirmationDialog/ConfirmationDialog.jsx#L12) | 12 | prop default | "Cerrar" | `buttons.close` |
| [components/modals/EntityEditorModal/EntityEditorModal.jsx](components/modals/EntityEditorModal/EntityEditorModal.jsx#L29) | 29 | prop default | "Guardar cambios" | `buttons.saveChanges` |
| [components/modals/EntityEditorModal/EntityEditorModal.jsx](components/modals/EntityEditorModal/EntityEditorModal.jsx#L33) | 33 | prop default | "Cancelar" | `buttons.cancel` |
| [components/modals/ListEditorModal/ListEditorModal.jsx](components/modals/ListEditorModal/ListEditorModal.jsx#L72) | 72 | prop default | "Cancelar" | `buttons.cancel` |

---

### 6. Error/Info Messages - NOT using t()

| File | Line | Type | Text | Suggested Key |
|------|------|------|------|----------------|
| [shared/utils/mediaValidation.js](shared/utils/mediaValidation.js#L34) | 34 | error message | "No se pudo leer la imagen" | `errors.mediaReadImage` |
| [shared/utils/mediaValidation.js](shared/utils/mediaValidation.js#L57) | 57 | error message | "No se pudo leer el video" | `errors.mediaReadVideo` |
| [interfaces/Login/login.api.js](interfaces/Login/login.api.js#L11) | 11 | error message | "Completa email y contraseña" | `login.errors.emptyFields` |
| [interfaces/Login/login.api.js](interfaces/Login/login.api.js#L15) | 15 | error message | "Credenciales incorrectas" | `login.errors.invalidCredentials` |
| [interfaces/Forums/logic/useForumEditorController.js](interfaces/Forums/logic/useForumEditorController.js#L130) | 130 | feedback message | "No se encontró el foro." | `forums.errors.notFound` |
| [interfaces/Forums/logic/useForumEditorController.js](interfaces/Forums/logic/useForumEditorController.js#L172) | 172 | feedback message | "No se pudo editar el foro." | `forums.errors.updateFailed` |
| [interfaces/NotFound/feature-data.js](interfaces/NotFound/feature-data.js#L3) | 3 | static message | "La URL que intentaste abrir no existe o ya no está disponible." | `notFound.description` |

---

### 7. Accessibility Text - sr-only AND Direct

| File | Line | Type | Text | Suggested Key |
|------|------|------|------|----------------|
| [components/feeds/replyModal/ReplyModal.jsx](components/feeds/replyModal/ReplyModal.jsx#L226) | 226 | sr-only | "Adjuntar multimedia" | `composer.attachMediaLabel` |
| [components/feeds/replyModal/ReplyModal.jsx](components/feeds/replyModal/ReplyModal.jsx#L235) | 235 | sr-only | "Añadir enlace" | `composer.addLinkLabel` |
| [components/feeds/opinion/detailPanel/OpinionDetailPanel.jsx](components/feeds/opinion/detailPanel/OpinionDetailPanel.jsx#L124) | 124 | sr-only | "Adjuntar multimedia" | `composer.attachMediaLabel` |
| [components/feeds/opinion/detailPanel/OpinionDetailPanel.jsx](components/feeds/opinion/detailPanel/OpinionDetailPanel.jsx#L132) | 132 | sr-only | "Añadir enlace" | `composer.addLinkLabel` |

---

## Additional Notes

### Already Using i18n (Correct Pattern)
These are using t() correctly - DO NOT modify:
- Login placeholders (some wrapped in t())
- Profile notifications labels
- NewsComposerModal titles
- Dialog confirmations in some cases

### Files Needing Attention
1. **components/feeds/detailPanel/parts/FeedDetailDiscussionToolbar/FeedDetailDiscussionToolbar.jsx** - Has direct button text "Cancelar" and "Añadir"
2. **components/feeds/replyModal/ReplyModal.jsx** - Has direct span text "Comentario" and "Aportación"
3. **components/feeds/shared/FeedCommunityNote.jsx** - "Los lectores añadieron contexto"
4. **interfaces/Login/Login.page.jsx** - Placeholders for emails/passwords
5. **All major aria-labels** - Need i18n support for accessibility

### Translation Keys Missing from locales
The following keys exist in code but should be verified in `src/shared/i18n/locales/`:
- `buttons.add`
- `buttons.removeItem`  
- `buttons.close`
- `compositor.attachMediaLabel`
- `compositor.addLinkLabel`
- Many section titles for layouts

---

## Recommended Next Steps

1. **Create new i18n keys** in `src/shared/i18n/locales/es.js`, `/en.js`, `/fr.js` for all missing translations
2. **Update component files** to wrap hardcoded strings with `t()` function
3. **Test all accessibility labels** to ensure i18n doesn't break screen readers
4. **Verify placeholder texts** are properly extracted to i18n (especially form inputs)
5. **Review default prop values** in reusable components (TagChip, ConfirmationDialog, etc.)
