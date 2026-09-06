# Plan: Empty-State Standardization, Aside Min-Height, and ReputationBadge Decoupling

**Project:** `app_noticias` (Sunreach)
**Plan ID:** 1788359086945
**Last updated:** 2026-09-02

## Decisions (resolved with the user)

1. **Empty states** → promote the *FollowingUsersSection* / *ForumList* pattern to a shared `EmptyState` component, refactor the 6 already-correct pages to use it, then migrate the 4 thin / dashed-border variants (`FeedItemList`, `HistoryPeoplePanel`, `NotificationsList`, `SearchResults`).
2. **Aside cut-off** → set a `min-height: calc(100vh - <layout_offset>)` on `.threeColumnMain`. Keep the existing single-scrollbar parallel-scroll mechanism untouched.
3. **ReputationBadge "developing"** → decouple severity from status by adding a new `data-status` attribute on the badge, so the brand purple is wired to a status selector and not to the generic `severity="info"` rule.

These three decisions are the only architectural choices. Everything else is mechanical and outlined as tasks below.

---

## Affected boundaries

| Layer | Files | Change |
|---|---|---|
| Design system (shared component) | `src/components/feedback/EmptyState/EmptyState.jsx` (new), `EmptyState.module.css` (new), `index.js` (new) | New |
| Page → shared component | `FollowingUsersSection.jsx`, `ForumList.jsx`, `ListsOverview.jsx`, `History.module.css`, `NotificationsList.jsx`, `SearchResults.module.css`, `FeedItemList.jsx`, `HistoryPeoplePanel.jsx`, `ProfileTimeline.jsx` (optional) | Mechanical refactor |
| Three-column layout | `AppThreeColumnScreen.module.css` | One rule added |
| ReputationBadge | `ReputationBadge.jsx`, `ReputationBadge.module.css` | One new prop, one new selector |
| ReputationBadge consumer | `NewsReputationBadge.jsx` | Pass the new `status` prop through |

No data model changes. No i18n additions required. No backend changes. No dependency upgrades.

---

## Tasks (ordered)

### Task 1 — Create the shared `EmptyState` component

**New file:** `src/components/feedback/EmptyState/EmptyState.jsx`

Props:

```text
icon          : string   — Font Awesome class (e.g. "fa-solid fa-user-group"); optional
title         : string   — required, rendered as <h2>
description   : string   — optional supporting copy
actionLabel   : string   — optional CTA label
onAction      : function — optional CTA handler
iconLabel     : string   — optional aria-label for the icon wrapper
className     : string   — optional extra class
```

**New file:** `src/components/feedback/EmptyState/EmptyState.module.css`

Mirror the visual grammar from `FollowingUsersSection.module.css:245-302` and `ForumList.module.css:141-190`:

- `.root`: `display: flex; flex-direction: column; align-items: center; text-align: center; gap: 12px; padding: 72px 32px;`
- `.icon`: 64×64 circle, `background-color: var(--color-primary-soft); color: var(--color-brand-primary);`
- `.title`: `font-size: 1.15rem; font-weight: 700; color: var(--secondary-color); margin: 0;`
- `.description`: `max-width: 360px; font-size: 0.95rem; line-height: 1.5; color: var(--muted-text); margin: 0;`
- `.cta`: pill button, `background: var(--button-primary-gradient, var(--color-brand-primary)); color: var(--button-primary-text-color, var(--color-white));`
- Mobile media query (≤ 768px): padding 48px 20px.

**New file:** `src/components/feedback/EmptyState/index.js`

Re-export the default export from `EmptyState.jsx`.

### Task 2 — Refactor already-correct pages to consume the shared component

Refactor (no visual change):

- `src/interfaces/Following/parts/FollowingUsersSection/FollowingUsersSection.jsx:13-39` — replace the inline `EmptyFollowingState` with `<EmptyState icon="fa-solid fa-user-group" title={t(...)} description={t(...)} actionLabel={t(...)} onAction={onDiscoverPeople} />`. Keep the same i18n keys.
- `src/interfaces/Forums/parts/ForumList/ForumList.jsx:33-49` — replace the inline empty JSX with `<EmptyState icon="fa-solid fa-people-group" ... />`. Keep `emptyMessage` / `emptyActionLabel` / `onEmptyAction` prop API.
- `src/interfaces/Lists/parts/ListsOverview/ListsOverview.jsx:33-49` — same pattern. Keep current prop API.
- `src/components/feeds/forumHome/ForumHomeFeedSection.jsx:63` — already delegates to `FeedItemList`, so once Task 3 is done, no change here.

Delete the now-unused `.emptyState`, `.emptyIcon`, `.emptyTitle`, `.emptyDescription`, `.emptyCta` blocks from each of these CSS modules.

### Task 3 — Migrate the thin / dashed-border empty states

- `FeedItemList.jsx:32-34` — when `items.length === 0`, render `<EmptyState icon="fa-regular fa-newspaper" title={resolvedEmptyMessage} />` (no CTA yet). Extend the prop API of `FeedItemList` to accept `emptyIcon`, `emptyActionLabel`, `onEmptyAction`, `emptyTitleKey` so callers can plug in richer states. Pass them through from `ForumsHomeTab.jsx:33`, `Home.page.jsx:208,232`, `History.page.jsx:85`.
- `HistoryPeoplePanel.jsx:18-19` — replace `<p className={styles.emptyState}>` with the shared component.
- `NotificationsList.jsx:138` — same.
- `SearchResults.page.jsx:128-132` — same.
- `History.page.jsx:98` (the *direct* tab empty state) — same.
- Delete the `.emptyState` rules from `History.module.css:44-52`, `NotificationsList.module.css:143-151`, `SearchResults.module.css:48-54`, `HistoryPeoplePanel.module.css:14-22`, `FeedItemList.module.css:7-12`.

Add unit test: `src/components/feedback/EmptyState/__tests__/EmptyState.test.jsx` covering: required `title` only, full CTA, mobile padding (jsdom), and `aria-label` passthrough on the icon.

### Task 4 — Aside min-height on `.threeColumnMain`

**File:** `src/layout/AppThreeColumnScreen.module.css`

Add one rule at the bottom of the file:

```css
.threeColumnMain {
  /* existing rules kept */
  min-height: calc(100vh - (var(--layout-offset, 8px) * 2));
}
```

Rationale: the grid track now never collapses below the viewport, so the parallel-scroll hook sees a `nativeMainMaxScroll` that is at least the viewport's worth. When the page is in an empty state, the empty-state padding (72px) is what shows in the visible top portion, and below it the page extends to the viewport bottom — the aside is fully visible, no cut-off, no leftover scroll gaps.

No change to `useParallelAsideScroll`. The hook already correctly extends the native scroll range via the spacer when the aside is taller than the (now-guaranteed-large-enough) main.

Add regression test: `src/layout/__tests__/AppThreeColumnScreen.layout.test.jsx` (jsdom) that mounts the layout with a short main and an empty-state sibling, asserts the main's `clientHeight` is ≥ the viewport height, and that the aside's `clientHeight` is not clipped (i.e. ≤ its `scrollHeight`).

### Task 5 — Decouple ReputationBadge severity from status

**File:** `src/components/feeds/shared/ReputationBadge/ReputationBadge.jsx`

Add a new optional `status` prop. Render both attributes:

```jsx
<span
  className={styles.statusLabel}
  data-severity={severity ?? "neutral"}
  data-status={status}
>
```

If `status` is `undefined` / `null` / empty, omit the attribute (`data-status={undefined}` → React skips it, no empty `data-status=""` in the DOM).

**File:** `src/components/feeds/shared/ReputationBadge/ReputationBadge.module.css`

Add at the bottom:

```css
.statusLabel[data-severity="info"][data-status="developing"] {
  color: #7c3aed;
}

.statusLabel[data-severity="info"][data-status="developing"]:is([data-theme="dark"] *, :global([data-theme="dark"]) *) {
  color: #a78bfa;
}
```

The first selector covers light. The second uses `:is()` and the `:global` token selector to apply the dark-mode purple when an ancestor carries `data-theme="dark"`. CSS Modules will scope `:global(...)` so that part is not rewritten by the module compiler.

**File:** `src/components/feeds/news/NewsReputationBadge.jsx`

Forward the status from the reputation state:

```jsx
<ReputationBadge
  severity={getNewsReputationSeverity(state.status)}
  status={state.status}
  ...
/>
```

**File:** `src/components/feeds/opinion/opinionFeedAdapter.jsx:140` and `OpinionDetailPanel.jsx:249`

For opinion integrity, the status string comes from `OPINION_INTEGRITY_STATUS` (`"normal"`, `"disguised-as-news"`). The current mapping to `severity` does not produce brand-purple needs, so don't forward `status` there unless the user wants an opinion-specific color. Leave them as `severity` only.

### Task 6 — Tests and validation

- `npm test` — full Jest run. New tests:
  - `EmptyState.test.jsx` (Task 1)
  - `ReputationBadge.test.jsx` — assert that with `severity="info" status="developing"`, the rendered `<span>` has both data attributes, and the computed style resolves to `rgb(124, 58, 237)` under jsdom (set `--color-info: #7c3aed` on the test root first).
  - `AppThreeColumnScreen.layout.test.jsx` (Task 4)
- `npm run lint`
- `npm run build` — confirms no CSS Module / Vite regression.
- Manual: dev server, navigate Forums → "Mis foros" empty state, Forums → Suggested empty state, History → People empty state, Notifications empty state, SearchResults empty state. Verify:
  - Aside is fully visible, no cut-off.
  - The empty state renders centered with the icon, title, description, and (where applicable) CTA.
  - Light + dark theme: the "Developing" badge is purple in both.
- Hard reload (Ctrl+Shift+R) at least once after the CSS Module changes — HMR can keep stale module references in the browser for one or two reloads.

---

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Existing pages depend on `.emptyState` / `.emptyCta` class names from their own CSS modules | Audit the page's existing snapshots and contract tests before deleting; update them. |
| `:global(...)` in CSS Modules can be tricky to scope correctly | Use `data-theme="dark"` set on `<html>` so any descendant selector with `:global([data-theme="dark"]) *` works. If it doesn't, fall back to adding `[data-theme="dark"]` rules in the same module file (CSS Modules allow this — the attribute selector is not transformed). |
| `min-height: calc(100vh - ...)` on `.threeColumnMain` could force the page to be taller than necessary on long-content pages, creating double scroll | The hook's spacer accounts for any extra native scroll range. The `100vh` value is exactly the visible viewport, so the page never extends beyond one viewport unless the aside is taller. |
| HMR may keep stale CSS Modules in the browser | Document a hard-reload step in `README.md` or surface a one-time `console.info` reminder. |
| `EmptyState` consumers that pass `actionLabel` without `onAction` (or vice versa) | Render the CTA only when **both** are truthy. Same convention as the current pages. |

## Out of scope

- Any rework of `useParallelAsideScroll` itself (already robust after the previous turn).
- Opinion integrity color tokens (only the *developing* status had a complaint).
- Mobile breakpoint redesign beyond reducing the empty-state padding to 48px 20px.
- Migrating `ProfileTimeline` empty states to the shared component — they currently use `ProfileShared.module.css` with the same visual grammar; included as **optional** in Task 3, can be deferred.

## Rollout

1. Implement Tasks 1 → 5 in a single branch.
2. Run `npm test` and `npm run lint` locally.
3. Open a single PR referencing this plan file by ID.
4. Manual QA on the four pages listed in Task 6 against both themes.
5. Ship behind the existing release flow (no feature flag required; visual-only change).

## Validation checklist (paste into the PR description)

- [ ] `npm test` passes; new tests cover EmptyState, ReputationBadge developing, and layout min-height.
- [ ] `npm run lint` passes.
- [ ] `npm run build` succeeds.
- [ ] Forums "Mis foros" empty state uses the new component (DevTools: `.EmptyState_root__…`).
- [ ] History "People" empty state uses the new component.
- [ ] Notifications empty state uses the new component.
- [ ] SearchResults empty state uses the new component.
- [ ] Aside never cuts off when the main is short, on all three-column pages.
- [ ] "Developing" badge renders in `#7c3aed` (light) and `#a78bfa` (dark).
- [ ] No console warnings about unused CSS variables after the deletion of per-page empty-state rules.
