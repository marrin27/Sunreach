# Plan: Standardize all empty states to the reference grammar

## Context

The only properly-standardized empty states in the app are:
- `FollowingUsersSection` — icon circle (64px, `var(--color-primary-soft)`), `iconLabel`, `title`, `description`, pill CTA
- `ForumList` (My Forums tab) — icon, title, CTA (missing description)
- `ListsOverview` — icon, title, CTA (missing description)

All other migrated empty states are partial implementations missing pieces. The `EmptyState` component already supports the full grammar (`icon`, `iconLabel`, `title`, `description`, `actionLabel`, `onAction`), but consumers don't consistently pass all props.

## Standardized empty-state grammar (reference: FollowingUsersSection)

Every empty state MUST render:
1. **Icon** — 64px circle, `var(--color-primary-soft)` bg, `var(--color-brand-primary)` fg, `font-size: 1.5rem`
2. **iconLabel** — aria-label for the icon wrapper (accessibility)
3. **Title** — `<h2>`, `font-size: 1.15rem`, `font-weight: 700`, `color: var(--secondary-color)`
4. **Description** — `<p>`, `max-width: 360px`, `color: var(--muted-text)`, `line-height: 1.5`
5. **CTA** — pill button, `var(--button-primary-gradient)` bg, `var(--radius-pill)` border-radius (when there's an action to take)

## Current gap analysis

| Consumer | icon | iconLabel | title | description | CTA | Status |
|---|---|---|---|---|---|---|
| FollowingUsersSection | ✅ | ✅ | ✅ | ✅ | ✅ | **Reference** |
| ForumList | ✅ | ❌ | ✅ | ❌ | ✅ | Missing description, iconLabel |
| ListsOverview | ✅ | ❌ | ✅ | ❌ | ✅ | Missing description, iconLabel |
| FeedItemList (Home/Forums/History news) | ❌ | ❌ | ✅ | ❌ | ✅ | Missing icon, iconLabel, description |
| HistoryPeoplePanel | ✅ | ❌ | ✅ | ❌ | ✅ | Missing description, iconLabel |
| NotificationsList | ✅ | ❌ | ✅ | ❌ | ✅ | Missing description, iconLabel |
| SearchResults | ✅ | ❌ | ✅ | ❌ | ✅ | Missing description, iconLabel |
| History direct tab | ✅ | ❌ | ✅ | ❌ | ✅ | Missing description, iconLabel |

## Required i18n keys

Add to all 3 locales (en/es/fr):

| Namespace | Key | English fallback |
|---|---|---|
| `forums` | `emptyDescription` | "Browse suggested forums to find communities you'd like to join." |
| `lists` | `emptyDescription` | "Create or save lists to organize your news and keep track of topics you care about." |
| `home` | `emptyDescription` | "Follow sources or explore trending topics to start seeing news here." |
| `history` | `emptyDescriptionNews` | "Save posts while reading to build your personal news history." |
| `history` | `emptyDescriptionPeople` | "Follow profiles to see who you've connected with recently." |
| `history` | `emptyDescriptionDirect` | "Follow live creators to catch their streams here." |
| `notifications` | `emptyDescription` | "Turn on notifications for the sources you follow to stay updated." |
| `search` | `emptyDescription` | "Try different keywords or explore trending topics to find what you're looking for." |

## Required code changes

### 1. FeedItemList — wire `emptyIcon` through all consumers

**File:** `src/components/feeds/FeedItemList/FeedItemList.jsx`
- Ensure `emptyIcon` is rendered in the empty state (already supported in component, just needs to be passed)

**Files to update:**
- `src/interfaces/Home/Home.page.jsx` — add `emptyIcon="fa-regular fa-newspaper"` to both FeedItemList instances
- `src/components/feeds/forumHome/ForumHomeFeedSection.jsx` — accept and forward `emptyIcon` prop to FeedItemList
- `src/interfaces/Forums/parts/ForumsHomeTab/ForumsHomeTab.jsx` — accept and forward `emptyIcon`
- `src/interfaces/Forums/parts/ForumsMainContent/ForumsMainContent.jsx` — pass `emptyIcon` to ForumsHomeTab
- `src/interfaces/History/History.page.jsx` — add `emptyIcon="fa-regular fa-newspaper"` to FeedItemList

### 2. Add `description` + `iconLabel` to all non-reference empty states

**ForumList** (`src/interfaces/Forums/parts/ForumList/ForumList.jsx`):
- Add `description={t("forums.emptyDescription", {}, "...")}`
- Add `iconLabel={t("forums.emptyIconAria", {}, "Forums")}`

**ListsOverview** (`src/interfaces/Lists/parts/ListsOverview/ListsOverview.jsx`):
- Add `description={t("lists.emptyDescription", {}, "...")}`
- Add `iconLabel={t("lists.emptyIconAria", {}, "Lists")}`

**HistoryPeoplePanel** (`src/interfaces/History/parts/HistoryPeoplePanel/HistoryPeoplePanel.jsx`):
- Add `description={t("history.emptyDescriptionPeople", {}, "...")}`
- Add `iconLabel={t("history.emptyIconAria", {}, "People")}`

**NotificationsList** (`src/interfaces/Notifications/parts/NotificationsList/NotificationsList.jsx`):
- Add `description={t("notifications.emptyDescription", {}, "...")}`
- Add `iconLabel={t("notifications.emptyIconAria", {}, "Notifications")}`

**SearchResults** (`src/interfaces/Explore/SearchResults/SearchResults.page.jsx`):
- Add `description={t("search.emptyDescription", {}, "...")}`
- Add `iconLabel={t("search.emptyIconAria", {}, "Search")}`

**History direct tab** (`src/interfaces/History/History.page.jsx`):
- Add `description={t("history.emptyDescriptionDirect", {}, "...")}`
- Add `iconLabel={t("history.emptyIconAria", {}, "Live")}`

### 3. FeedItemList description

The description for FeedItemList empty state comes from the `emptyMessage` — it IS the title. We need a separate description. Options:
- **A.** Add an `emptyDescription` prop to FeedItemList (cleanest, explicit)
- **B.** Derive description from the message text (fragile, mixes concerns)

**Recommendation: Option A** — add `emptyDescription` prop to FeedItemList, wire it through all consumers.

**i18n keys for FeedItemList descriptions:**
- `home.emptyDescription` = "Follow sources or explore trending topics to start seeing news here."
- `history.emptyDescriptionNews` = "Save posts while reading to build your personal news history."

### 4. Update EmptyState test to cover full grammar

**File:** `src/components/feedback/EmptyState/__tests__/EmptyState.test.jsx`
- Add test that verifies all five elements render when full props are passed
- Add test that `iconLabel` produces `aria-label` on the wrapper

## Validation

1. `npm test -- --testPathPatterns='EmptyState|FeedItemList|ForumList|ListsOverview|History|Notifications|SearchResults'` — all pass
2. Full `npm test` — no regressions (baseline: 1111/1112, 1 pre-existing failure)
3. `npm run build` — succeeds
4. `npm run lint` — clean

## Rollout order

1. Add i18n keys (all 3 locales)
2. Add `emptyDescription` prop to FeedItemList
3. Wire `emptyIcon` through FeedItemList consumer chain
4. Add `description` + `iconLabel` to all non-reference empty states
5. Update tests
6. Validate

## Risks

- Adding `emptyDescription` to FeedItemList is a prop surface change; existing consumers that don't pass it will still work (it's optional)
- No CSS changes needed — EmptyState.module.css already styles all five elements
- No breaking changes to existing navigation behavior
