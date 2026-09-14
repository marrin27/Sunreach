# Reestructuración del sistema de comentarios: diferenciar "comentarios normales" de "aportaciones"

## Contexto

El término "discussion" se usa erróneamente en el código para referirse a aportaciones (contributions). Además, el campo de datos `news.comments` contiene ambos tipos (filtrados por `comment.mode === "contribution"`), y la UI mezcla lógica de aportaciones con lógica general del panel de detalle, generando ambigüedad entre código e interfaz.

## Principio guía

- **"discussion"** → **"contribution"** en TODO el código, variables, componentes, i18n y tests.
- **`src/components/feeds/comments/`** → SOLO comentarios normales (sin cambios de contenido).
- **`src/components/feeds/contributions/`** → NUEVO directorio para UI específica de aportaciones.
- El modo `"contribution"` vs `"comments"` en `conversationMode` permanece como contrato interno (no es nombre visible).

## Estructura de directorios propuesta

```
src/components/feeds/
├── comments/                      # Normal comments ONLY (unchanged)
│   ├── FeedComments.jsx
│   ├── commentRenderers.jsx
│   ├── context/FeedThreadContext.jsx
│   ├── hooks/useFeedComments.js
│   ├── hooks/threadUtils.js
│   ├── hooks/__tests__/threadUtils.test.js
│   └── parts/
│       ├── FeedCommentToolbar/
│       ├── FeedCommentThread/
│       ├── FeedCommentComposer/
│       ├── FeedCommentAvatar/
│       └── FeedCommentActionButton/
├── contributions/                 # NEW: contribution-specific UI
│   ├── index.js                   # barrel: export ContributionList, ContributionComposer
│   ├── ContributionList.jsx       # renders contribution items (conditional render extracted from FeedComments)
│   ├── ContributionComposer.jsx   # mode="contribution" path extracted from ReplyModal
│   ├── hooks/
│   │   └── useContributionIntent.js # intent state (aclarar/refutar) management
│   └── parts/
│       └── ContributionIntentToolbar.jsx  # renamed from FeedDetailDiscussionToolbar
├── replyModal/                    # ReplyModal (shared, updated terminology)
│   └── ReplyModal.jsx             # allowContribution (was allowDiscussion)
├── detailPanel/                   # Detail panel shell (updated terminology)
│   ├── FeedDetailPanel.jsx
│   ├── utils/feedDetailConstants.js  # CONTRIBUTION_INTENT_OPTIONS (was DISCUSSION_INTENT_OPTIONS)
│   ├── parts/
│   │   ├── FeedDetailContributionToolbar.jsx  # renamed from FeedDetailDiscussionToolbar
│   │   ├── FeedDetailCommentComposer/
│   │   ├── FeedDetailContentComposer/
│   │   ├── FeedDetailConversationHeader/
│   │   ├── FeedDetailBody/
│   │   └── FeedDetailSection/
│   └── hooks/
│       ├── useFeedDetailComposer.js  # all discussion* → contribution*
│       ├── useFeedDetailController.js # all discussion* → contribution*
│       ├── useFeedDetailComments.js  # resolvedAllowDiscussion → resolvedAllowContribution
│       └── ...
└── shared/                        # FeedCommunityNote.jsx (already uses contribution)
```

## Fase 1: Reemplazo global de nomenclatura "discussion" → "contribution"

### 1.1 Variables y estados

| Archivo | Original | Nuevo |
|---------|----------|-------|
| `replyModal/ReplyModal.jsx` | `allowDiscussion` | `allowContribution` |
| `replyModal/ReplyModal.jsx` | `discussionIntent` / `setDiscussionIntent` | `contributionIntent` / `setContributionIntent` |
| `replyModal/ReplyModal.jsx` | `discussionIntentOptions` | `contributionIntentOptions` |
| `replyModal/ReplyModal.jsx` | `isDiscussionMode` | `isContributionMode` |
| `detailPanel/utils/feedDetailConstants.js` | `DISCUSSION_INTENT_OPTIONS` | `CONTRIBUTION_INTENT_OPTIONS` |
| `detailPanel/utils/feedDetailConstants.js` | JSDoc "Discussion intents" | "Contribution intents" |
| `detailPanel/hooks/useFeedDetailComposer.js` | `discussionIntent` / `setDiscussionIntent` | `contributionIntent` / `setContributionIntent` |
| `detailPanel/hooks/useFeedDetailComposer.js` | `discussionAttachments` | `contributionAttachments` |
| `detailPanel/hooks/useFeedDetailComposer.js` | `discussionError` | `contributionError` |
| `detailPanel/hooks/useFeedDetailComposer.js` | `isAddingDiscussionLink` | `isAddingContributionLink` |
| `detailPanel/hooks/useFeedDetailComposer.js` | `discussionLinkDraft` / `setDiscussionLinkDraft` | `contributionLinkDraft` / `setContributionLinkDraft` |
| `detailPanel/hooks/useFeedDetailComposer.js` | `isDiscussionMode` | `isContributionMode` |
| `detailPanel/hooks/useFeedDetailComposer.js` | `hasDiscussionEvidence` | `hasContributionEvidence` |
| `detailPanel/hooks/useFeedDetailComposer.js` | `localizedDiscussionIntentOptions` | `localizedContributionIntentOptions` |
| `detailPanel/hooks/useFeedDetailComposer.js` | `discussionShortcutProps` (returned) | `contributionShortcutProps` |
| `detailPanel/hooks/useFeedDetailComposer.js` | `renderDiscussionToolbar` (returned) | `renderContributionToolbar` |
| `detailPanel/hooks/useFeedDetailController.js` | `discussionIntent`, `discussionAttachments`, etc. (destructured) | `contributionIntent`, `contributionAttachments`, etc. |
| `detailPanel/hooks/useFeedDetailController.js` | `discussionShortcutProps` | `contributionShortcutProps` |
| `detailPanel/hooks/useFeedDetailController.js` | `renderDiscussionToolbar` | `renderContributionToolbar` |
| `detailPanel/hooks/useFeedDetailController.js` | JSDoc "discussion validation" | "contribution validation" |
| `detailPanel/FeedDetailPanel.jsx` | `renderDiscussionToolbar` | `renderContributionToolbar` |
| `detailPanel/FeedDetailPanel.jsx` | `discussionShortcutProps` | `contributionShortcutProps` |
| `detailPanel/parts/FeedDetailCommentComposer/` | `renderDiscussionToolbar`, `isDiscussionMode` | `renderContributionToolbar`, `isContributionMode` |
| `detailPanel/parts/FeedDetailContentComposer/` | `discussionShortcutProps`, `renderDiscussionToolbar` | `contributionShortcutProps`, `renderContributionToolbar` |
| `detailPanel/parts/FeedDetailConversationHeader/` | `allowDiscussion`, `isDiscussionMode` | `allowContribution`, `isContributionMode` |
| `detailPanel/parts/FeedDetailSection/` | `discussionShortcutProps` | `contributionShortcutProps` |
| `detailPanel/parts/FeedDetailBody/` | `isDiscussionMode` | `isContributionMode` |
| `detailPanel/parts/FeedDetailBody/` | JSDoc "Discussion mode" | "Contribution mode" |
| `detailPanel/parts/FeedCommunityNote.jsx` | JSDoc "discussion comment" | "contribution comment" |
| `detailPanel/hooks/useFeedDetailComments.js` | `resolvedAllowDiscussion` (param + comment) | `resolvedAllowContribution` |
| `feedCard/parts/FeedItemBody/FeedItemBody.jsx` | `handleDiscussionShortcut` | `handleContributionShortcut` |
| `feedCard/parts/FeedItemBody/FeedItemBody.jsx` | `showDiscussionShortcut` | `showContributionShortcut` |
| `feedCard/parts/FeedItemBody/FeedItemBody.jsx` | JSDoc `handleDiscussionShortcut` | `handleContributionShortcut` |
| `feedCard/FeedItemCard.jsx` | `handleDiscussionShortcut={handleOpenReplyModal}` | `handleContributionShortcut={handleOpenReplyModal}` |
| `interfaces/Lists/hooks/useListsDetailActions.js` | `openDiscussion` (param + JSDoc) | `openContribution` |
| `interfaces/Lists/hooks/useListsDetailActions.js` | "Opens a news discussion view" | "Opens a news contribution view" |

### 1.2 Componente FeedDetailDiscussionToolbar → FeedDetailContributionToolbar

- **Renombrar archivo**: `FeedDetailDiscussionToolbar.jsx` → `FeedDetailContributionToolbar.jsx`
- **Renombrar CSS**: `FeedDetailDiscussionToolbar.module.css` → `FeedDetailContributionToolbar.module.css`
- **Renombrar directorio**: `parts/FeedDetailDiscussionToolbar/` → `parts/FeedDetailContributionToolbar/`
- **Actualizar importaciones** en `FeedDetailPanel.jsx`, `feedDetailStylePropagation.test.jsx`
- **Actualizar props internas**: todos los `discussion*` props → `contribution*`
- **Actualizar JSDoc**: "evidence controls for contribution/discussion mode" → "evidence controls for contribution mode"

### 1.3 i18n keys

Archivos: `src/i18n/locales/{en,es,fr}/feeds/feed.js`

| Key antigua | Key nueva |
|-------------|-----------|
| `discussionIntentClarify` | `contributionIntentClarify` |
| `discussionIntentRefute` | `contributionIntentRefute` |
| `discussionContributionPlaceholder` | `contributionPlaceholder` |
| `discussionComposerAria` | `contributionComposerAria` |

Nota: Los valores de traducción se mantienen sin cambio ("Aclarar", "Refutar", etc.).

## Fase 2: Creación del directorio `contributions/`

### 2.1 `src/components/feeds/contributions/index.js`

Barrel export con los componentes públicos del módulo.

### 2.2 `src/components/feeds/contributions/ContributionList.jsx`

Extraer la lógica condicional de renderizado de contribuciones desde `FeedComments.jsx` (actualmente no existe como componente separado, pero la rendering diferenciada está embebida). En su lugar, extraer la parte de `FeedDetailBody.jsx` que decide entre "No contributions yet" y "No comments yet" según `isDiscussionMode`.

### 2.3 `src/components/feeds/contributions/hooks/useContributionIntent.js`

Mover la gestión del estado de intento (`aclarar`/`refutar`) desde `useFeedDetailComposer.js` a este hook reutilizable. El hook actual se simplifica al delegar esta responsabilidad.

## Fase 3: Actualización de tests

### 3.1 `feedDetailStylePropagation.test.jsx`

- Mock imports: `FeedDetailDiscussionToolbar` → `FeedDetailContributionToolbar`
- Estado mock: todos los `discussion*` → `contribution*`
- Props mock: `isDiscussionMode` → `isContributionMode`, `discussionShortcutProps` → `contributionShortcutProps`

### 3.2 Tests que referencian `DISCUSSION_INTENT_OPTIONS` o `discussion*` variables

Buscar y actualizar cualquier test que importe o referencie nomenclatura antigua.

### 3.3 Añadir test de separación

Crear `src/components/feeds/contributions/__tests__/contributionContract.test.jsx` que verifique:
- `ContributionList` no renderiza cuando `conversationMode === "comments"`
- `ContributionList` filtra solo items con `mode === "contribution"`
- `FeedDetailContributionToolbar` recibe `contribution*` props (no `discussion*`)

## Fase 4: Verificación

1. **Tests**: `npx jest --runInBand` — todos deben pasar (los 2 fallos pre-existentes permanecen)
2. **Lint**: `npx eslint src/components/feeds/` — cero errores en directorio modificado
3. **Build**: `npx vite build` — exitosa
4. **Búsqueda residual**: `rg "discussion" src/components/feeds/ src/interfaces/Lists/ src/i18n/locales/` — cero coincidencias en contexto de contribuciones (excepto "community note discussion" si existe en comentario code, y "FeedDiscussionToolbar" si el rename no se completó)

## Archivos críticos a modificar

| Prioridad | Archivo | Tipo de cambio |
|-----------|---------|---------------|
| P0 | `detailPanel/hooks/useFeedDetailComposer.js` | Rename all `discussion*` |
| P0 | `detailPanel/hooks/useFeedDetailController.js` | Rename all `discussion*` |
| P0 | `detailPanel/FeedDetailPanel.jsx` | Rename + re-import |
| P0 | `detailPanel/parts/FeedDetailDiscussionToolbar/*` | Rename component |
| P0 | `detailPanel/utils/feedDetailConstants.js` | Rename constant |
| P0 | `replyModal/ReplyModal.jsx` | Rename `allowDiscussion` etc. |
| P0 | `i18n/locales/{en,es,fr}/feeds/feed.js` | Rename 4 keys each |
| P0 | `feedCard/parts/FeedItemBody/FeedItemBody.jsx` | Rename props |
| P1 | `feedCard/FeedItemCard.jsx` | Update prop name |
| P1 | `detailPanel/parts/*` (all) | Update prop plumbing |
| P1 | `detailPanel/__tests__/feedDetailStylePropagation.test.jsx` | Update mocks |
| P1 | `interfaces/Lists/hooks/useListsDetailActions.js` | Rename `openDiscussion` |
| P2 | `comments/FeedComments.jsx` | Optional: contribution separation |
| P2 | `detailPanel/parts/FeedDetailBody/FeedDetailBody.jsx` | Update `isDiscussionMode` |
| P2 | `detailPanel/hooks/useFeedDetailComments.js` | Update `resolvedAllowDiscussion` |
| P2 | `contributions/` (new) | New directory |

## Riesgos

- **Busquedas residuales**: El término "discussion" podría aparecer en contextos legítimos (CSS class names como `.discussionToolbar`, comentarios de código explicativos). Cada instancia debe evaluarse caso por caso.
- **Contrato `onMediaSelect(event, index)`**: No afectado por estos cambios.
- **`news.comments` data field**: No se renombra (es campo de API/data). Solo se actualiza la nomenclatura de UI.
- **`conversationMode === "contribution"`**: El valor string `"contribution"` del mode NO cambia (ya es correcto). Solo cambian nombres de variables y componentes que contienen "discussion".
