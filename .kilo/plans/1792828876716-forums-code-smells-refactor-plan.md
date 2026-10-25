# Plan: Refactor and clean up Forums interface (code smells/inconsistencies)

## Goal
Address identified code smells and inconsistencies in the Forums interface. Treat items as issues to fix unless they are justified as backward compatibility (and mark/plan deprecation). Prioritize safe, incremental changes that don't break routing/i18n/contracts.

## Scope
- Interfaces: `src/interfaces/Forums/**`
- Repositories/helpers/selectors/constants: `src/features/forums/**`
- i18n forums namespaces: `src/i18n/locales/*/forums/**`
- Related contracts (posts/forum scope) only where directly used by forums

## Identified issues and plan

### 1) Terminología `forum` vs `forums` (i18n split)
- Problem: `src/i18n/locales/*/forums/forum.js` (namespace `forum`) mixed with `forums.js` (namespace `forums`); some strings use "forum" in Spanish/English inappropriately. Components sometimes reference both.
- Action:
  1. Audit all usages of `t("forum.*", ...)` across codebase (grep). Map to `forums.*` equivalents.
  2. Consolidate keys into `forums.*` namespaces for all locales (es/en/fr). Keep backward compatible: add aliases in `forums.js` pointing to existing values or copy keys from `forum.js` into `forums.js` and deprecate `forum.js`.
  3. Update consumers to use `forums.*` only.
  4. Remove or keep `forum.js` as re-export with deprecation notice (if many references remain temporarily). Prefer full migration.
- Risk: Missing keys in some locale.
- Validation: Grep for `t("forum.` after changes; run i18n tests if exist.

### 2) Duplicación agrupación news/opinions
- Problem: `buildForumNewsItems` and `buildForumOpinionItems` nearly identical in `src/features/forums/repositories/forums.content.js`.
- Action:
  1. Extract `buildForumGroupedItems({ forumId, items, groupSize, idPrefix, getGroupTitle, countKey, itemsKey, forumOnlyCheck })` generic helper.
  2. Reimplement both using helper with specific mappers (`getGroupTitle` for news uses `text`, for opinions `context`).
  3. Keep exported names same for backward compatibility.
- Risk: Subtle differences (title source, keys). Unit test grouping behavior.
- Validation: Compare output shape for fixtures.

### 3) Acceso a roles / normalización
- Problem: Multiple paths to get role (`getForumRoleForHandle`, `getForumMemberRoleMap`, `normalizeForumRole` accepting plurals). 
- Action:
  1. Document canonical source: prefer `getForumRoleForHandle` or `getForumMemberRoleMap` from selectors/helpers. Keep `normalizeForumRole` as normalization layer.
  2. Mark plural forms (`moderators`, `members`) as legacy in JSDoc; add TODO to remove once confirmed unused.
  3. Ensure all consumers go through normalization.
- Risk: Low if just docs/cleanup.
- Validation: Search for raw role string comparisons.

### 4) Inconsistencia títulos agrupados / tipos reporte
- Problem: Group titles from different fields (`news[0].text` vs `opinions[0].context`), report defaults/types differ.
- Action:
  1. Centralize `getForumGroupTitle(item, type)` helper in `forums.helpers` or `forums.content` utils.
  2. Document contract (when `text` vs `context` used). Consider normalizing entities to common shape if cheap, else just helper.
  3. Review `reportForumContent` defaults: ensure callers pass correct `contentType` (already done in places). Make default safer or require explicit type.
- Risk: Low.
- Validation: Check grouped items render correctly.

### 5) Communications agrupación con namespace hack
- Problem: `getForumCommunicationItems` passes `${forumId}-communication` as id to `buildForumOpinionItems` (line ~395 in forums.content.js). Unclear and collision-prone.
- Action:
  1. Extend grouping helper to accept `groupId` separate from `forumId` (or pass full config). 
  2. Or create `buildForumCommunicationItems` using same logic but explicit group id.
  3. Prefer explicit over string concatenation hack.
- Risk: ID changes affect keys - check if used as keys in lists.
- Validation: Verify list keys stable.

### 6) i18n fallbacks hardcodeados
- Problem: Some hardcoded fallbacks in Spanish/English in components (ForumDetail.page.jsx, ForumsMainContent.jsx).
- Action:
  1. Move all user-facing strings to i18n keys. Add missing keys to all locales.
  2. Use translation keys consistently with fallbacks from locale files, not inline literals where possible.
- Risk: Missing translations.
- Validation: Grep for hardcoded user strings in forums components.

### 7) Naming/IDs consistency (docs)
- Problem: Mixed language IDs (en tabs, es topic filters) - intentional for routing? 
- Action: Document the contract in comments (already partially done). No change unless tests fail. Only fix if causing bugs.

## Execution order (safe)
1. **Audit**: Grep for `t("forum.`, `buildForumNewsItems|buildForumOpinionItems`, communications grouping, hardcoded fallbacks.
2. **i18n consolidation** (low risk): Move `forum.*` to `forums.*`, update consumers.
3. **Refactor grouping**: Extract helper, replace both functions.
4. **Communications**: Fix grouping to avoid hacky id concatenation.
5. **Cleanup roles/docs**: Add deprecation notes, centralize helpers.
6. **Fallbacks**: Replace hardcoded strings with i18n keys.
7. **Tests/verification**: Check affected components render, no console errors.

## Files to touch (anticipated)
- `src/i18n/locales/*/forums/forum.js` (consolidate/remove or alias)
- `src/i18n/locales/*/forums/forums.js` (merge keys)
- `src/features/forums/repositories/forums.content.js` (grouping helper + communications)
- `src/features/forums/repositories/forums.helpers.js` (add helpers if needed)
- `src/interfaces/Forums/**` (update i18n usage, replace fallbacks)
- `src/interfaces/Forums/model/forumRoleLabels.js` (docs/deprecation notes)

## Validation
- Grep: `t("forum\.` returns nothing (after migration)
- Grouping produces same structure for fixtures
- Communications tab still groups correctly
- All forum strings translated
- No routing breaks

## Open questions (to confirm)
1. Can we remove `forum` namespace entirely, or need temporary alias for compatibility?
2. Are there external consumers expecting old i18n structure?
3. Is the `forumId + '-communication'` group id used elsewhere as key?
4. Any tests asserting specific group id formats?

If answers unknown, keep aliases and avoid changing persisted/group ids unnecessarily.
