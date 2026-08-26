# Plan: Remove all Spanish from code, translate to English

## Scope
Translate every Spanish string, comment, and identifier in the codebase to English.
**DO NOT touch** `src/i18n/locales/**` (translation source files).

## Rule
- **Static content** = translate: fallback strings, comments, CSS comments, markdown, mock data fixtures, test fixtures/descriptions, hardcoded template literals.
- **Dynamic content** = do NOT translate: runtime variable values, API responses, user-generated content, data that changes at runtime.

## Completed so far
- Fallback strings in ~50 JSX/JS files (SignUp, Login, Home, Explore, History, Lists, Forums, Profile, FeedComposer, feeds, etc.)
- JSDoc/inline comments in `useSignUpController.js`, `signup.api.js`, `user/repositories/index.js`, `search.schema.js`, `home.publish.js`, `forums.helpers.js`, `components/index.js`, etc.
- CSS comments in 9 module files
- `src/layout/ThreeColumnScreenPolicy.md` → English

## Remaining work (prioritized)

### High priority — static content still in Spanish

1. **`src/features/forums/repositories/forums.mock.js`**
   - `FORUM_ROLE.MODERATOR: "moderador"` → `"moderator"`
   - `FORUM_ROLE.MEMBER: "miembro"` → `"member"`
   - `bannerAlt: "Persona revisando gráficos económicos en una tableta."` → `"Person reviewing economic graphs on a tablet."`
   - Forum `id` slugs and `tabs` values are Spanish identifiers; translate them and update all references throughout the codebase.

2. **`src/features/forums/repositories/forums.helpers.js`**
   - `buildForumRules()` default rules still in Spanish
   - Any remaining Spanish comments

3. **`src/interfaces/Forums/hooks/useForumsForumActions.js`**
   - Fallback strings: `"Has alcanzado el límite de ${result.limit} forums."` → `"You have reached the limit of ${result.limit} forums."`

4. **`src/interfaces/Forums/parts/ForumEditorModal/parts/ForumEditorRulesField/ForumEditorRulesField.jsx`**
   - Mojibake: `"AÃ±adir"` → `"Add"`
   - `"AÃ±ade la primera norma del forum."` → `"Add the first forum rule."`
   - `"Norma del forum"` → `"Forum rule"`
   - `"Eliminar norma"` → `"Remove rule"`

5. **`src/interfaces/Forums/parts/ForumEditorModal/parts/ForumEditorBannerField/ForumEditorBannerField.jsx`**
   - `"Previsualización  del banner del forum"` → `"Forum banner preview"`
   - `"Cambiar banner del forum"` → `"Change forum banner"`

6. **`src/interfaces/Profile/parts/ProfileEditorModal/parts/ProfileEditorCollections/ProfileEditorCollections.jsx`**
   - Mojibake: `"AÃ±adir"` → `"Add"`
   - `"AÃ±ade tu primer reconocimiento."` → `"Add your first recognition."`
   - `"AÃ±ade tus coberturas mÃ¡s relevantes."` → `"Add your most relevant coverages."`
   - `"Reconocimientos"` → `"Recognitions"`
   - `"Coberturas destacadas"` → `"Featured coverages"`
   - `"Eliminar cobertura"` → `"Remove coverage"`
   - `"Haz clic para editar la cobertura"` → `"Click to edit coverage"`
   - `"Guardar"` → `"Save"`

7. **`src/interfaces/Profile/parts/ProfileEditorModal/hooks/useProfileEditorForm.js`**
   - `"Nombre"` → `"Name"`
   - `"Biografía"` → `"Bio"`
   - `"Ubicación"` → `"Location"`
   - `"Sitio web"` → `"Website"`
   - `"Correo"` → `"Email"`

8. **`src/features/user/repositories/hydration.js`**
   - `"Fotografía abstracta utilizada como cabecera del perfil."` → `"Abstract photograph used as profile header."`
   - `"Este usuario no existe"` → `"This user does not exist"`
   - `"Ubicación no especificada"` → `"Location not specified"`
   - `"Sin fecha de incorporación visible"` → `"No visible join date"`

9. **`src/features/user/repositories/index.js`**
   - Translate remaining JSDoc comments

10. **`src/features/lists/contexts/ListsUserContext.jsx`**
    - `"Tú"` → `"You"`
    - `"@tu_cuenta"` → `"@your_account"`
    - `"lista"` → `"list"`
    - `"Nueva lista"` → `"New list"`

11. **`src/features/forums/repositories/forums.content.js`**
    - `"Comunicación oficial de ${forum.title}."` → `"Official communication from ${forum.title}."`

### Medium priority — test files

12. **`src/components/modals/FeedComposerModal/__tests__/FeedComposerModal.poll.test.jsx`**
    - Test descriptions and fixtures

13. **`src/components/modals/FeedComposerModal/__tests__/FeedComposerModal.dropdowns.test.jsx`**
    - Test descriptions

14. **`src/components/modals/FeedComposerModal/__tests__/feedComposerPayload.test.js`**
    - Fixture strings: `"Página extra"` → `"Extra page"`, `"Página sin adjunto"` → `"Page without attachment"`

15. **`src/interfaces/Profile/parts/ProfileEditorModal/__tests__/profileEditorModel.test.js`**
    - Test descriptions and fixtures

16. **`src/interfaces/Profile/parts/ProfileEditorModal/__tests__/ProfileEditorModal.test.jsx`**
    - Test descriptions and fixtures

17. **`src/components/feeds/feedCard/__tests__/FeedItemCard.contract.test.jsx`**
    - Test descriptions and fixtures

18. **`src/components/feeds/forumHome/__tests__/ForumHomeFeedSection.contract.test.js`**
    - Mojibake: `"semÃ¡tica crÃ­tica"` → `"critical semantics"`

19. **`src/components/feeds/news/news.media.contract.test.jsx`**
    - Test descriptions

20. **`src/components/bars/ExploreSearchBar/ExploreSearchBar.contract.test.jsx`**
    - Test descriptions and fixtures

21. **`src/interfaces/Home/feature-data/__tests__/home.selectors.test.js`**
    - Test descriptions

22. **`src/interfaces/Explore/SearchResults/feature-data/__tests__/searchResults.selectors.test.js`**
    - Test descriptions

23. **`src/interfaces/Explore/SearchResults/adapters/__tests__/searchResultsFeedAdapter.test.js`**
    - Test descriptions (mojibake)

24. **`src/interfaces/Lists/adapters/__tests__/AddNewsToListFeedAdapter.test.js`**
    - Test descriptions (mojibake)

### Lower priority — remaining source files

25. **`src/interfaces/Explore/feature-data/__tests__/useTrendDetailController.test.jsx`**
    - Test data using Spanish tab IDs

26. **`src/features/forums/repositories/forums.selectors.js`**
    - JSDoc references to Spanish tab IDs

27. **`src/features/forums/repositories/forums.mutations.js`**
    - Spanish tab IDs in mutation data

28. **`src/application/routes/ExploreRoute.jsx`**
    - Spanish tab ID in route key

29. **`src/interfaces/Forums/hooks/useForumsHydration.js`**
    - Spanish default tab value

30. **`src/interfaces/Forums/hooks/useForumsDerivedData.js`**
    - Spanish default tab value

31. **`src/features/explore/repositories/explore.repository.js`**
    - Spanish tab ID in map access

## Execution notes
- For forum IDs and tab IDs (`"para-ti"`, `"nacional"`, etc.), translate them to English AND update ALL references across the codebase.
- `profileHeaderModel.js:37` regex `[a-záéíóúñ]+` must be preserved.
- Do NOT touch `src/i18n/locales/**`.
- After all changes, grep for `[\x{00C0}-\x{00FF}]` in non-i18n files to verify completeness.
