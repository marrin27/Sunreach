# Plan: Make "Create Post" app-wide + rename news→post terminology

## Context

"Create Post" creates any post type (news, opinion, forum post), not only news. The current naming (`handleAddNews`, `onAddNews`, `handleOpenModal`, `composerPresetPost`, `handleEditNews`) implies news-only and is misleading. Additionally, the composer is owned by Home: `PostComposerModal` is mounted only in `Home.page.jsx`, and the app-shell `onRequestAddNews` is a no-op, so "Add news" from the sidebar does nothing on non-Home routes.

## Goals

1. Rename news-centric identifiers in the create/edit-post flow to post-centric ones.
2. Lift the composer state + modal to the app-shell level so "Create Post" works from any route (sidebar, in-page buttons, edit intents).

## Rename mapping (composer/create-post flow only)

| Old | New |
|---|---|
| `handleOpenModal` | `handleOpenComposer` |
| `handleEditNews` (Home) | `handleEditPost` |
| `composerPresetPost` (prop) | `composerPresetPost` (already ok) / keep |
| `openComposer` / `openComposerWithPreset` | keep (already post-neutral) |
| `isModalOpen` (Home composer) | `isComposerOpen` |
| `handleAddNews` (useViewNavigationActions) | `handleAddPost` |
| `onAddNews` (props/context) | `onAddPost` |
| `onRequestAddNews` (app shell) | `onRequestAddPost` |
| `handleAddNews` (controllers: Profile/Forums/etc.) | `handleAddPost` |
| `handleAddNewsToList` | keep (Lists-specific, "add news to list" is a different feature) |
| `onEditNews` (post lists) | `onEditPost` |
| `handleEditNews` (Lists/History/Profile) | `handleEditPost` |

Out of scope (different feature): `addNewsToList`, `ADD_NEWS_TO_LIST_*`, `handleAddNewsToList`.

## Lift plan (app-shell composer)

1. Create `src/application/appShell/AppComposerProvider.jsx` (or extend `AppShellContext`) exposing `isComposerOpen`, `composerPreset`, `openComposer(preset)`, `closeComposer(options)`, plus `publishComposer`. Mount a single `PostComposerModal` in `BrowserRouteHost` (or the app shell root) so it survives route changes.
2. Remove composer ownership from Home:
   - Delete `useHomeComposer.js` (or reduce to a thin re-export).
   - `useHomeController` consumes `useComposer()` from the global provider instead of local `useComposerState`.
   - `Home.page.jsx` removes the local `PostComposerModal` mount and reads `isComposerOpen`/`composerPreset` from the provider.
3. Wire the sidebar globally:
   - `BrowserRouteHost.onRequestAddPost` (renamed from `onRequestAddNews`) calls `openComposer(payload.presetPost)` instead of no-op.
   - `useViewNavigationActions` calls `onRequestAddPost` (renamed).
   - Each view's `handleAddPost` (renamed from `handleAddNews`) keeps building the snapshot and forwarding the intent; now it actually opens the composer.
4. Preserve edit-preset flow: `handleEditPost` calls `openComposer(news)`.
5. Persist draft in the provider (optional, recommended) to avoid losing in-progress posts on navigation.

## Validation

- Unit tests: `HomeRoute.test.jsx` mock path updated to `PostComposerModal` (already mocked); rename mock identifiers accordingly.
- Sidebar "Add post" works on Profile/Forums/Explore/Settings routes (manual + integration test).
- Edit flow opens composer with preset on non-Home routes.
- Lint (`npm run lint`) clean; tests (`npm test`) no new failures.
- Search repo for leftover `handleAddNews`/`onAddNews`/`onRequestAddNews`/`handleOpenModal` in the composer flow to ensure complete rename.

## Risks

- Large rename touches many files; do in atomic commits per concern (rename first, then lift) to keep diffs reviewable.
- `handleAddNewsToList` and `addNewsToList` must NOT be renamed (different feature).
- Tests reference mock module paths and prop names; update in lockstep.

## Open questions

- Should the global composer auto-navigate to Home before opening, or render as an overlay on the current route? (Recommendation: overlay on current route, no navigation.)
- Should in-progress drafts persist across route changes? (Recommendation: yes, store in provider state.)
