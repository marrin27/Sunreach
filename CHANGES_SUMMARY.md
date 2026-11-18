# Changes Summary

This file summarizes the work done in the current working tree.

## Modified files (58)

See `git diff --stat` for line counts. Key areas:

- **API layer**: `src/api/apiRepository.js`, `src/api/httpClient.js`, new `src/api/pagination.js`
- **Explore**: `ExploreDataProvider.jsx`, `TrendDetail/*`, `explore.tabs.js`, `explore.repository.js`
- **Forums**: repositories, controllers, derived data
- **History**: `History.page.jsx`, controller, repository, CSS, i18n
- **Home**: `home.api.js`, `home.publish.js`, composer, navigation state, aside model
- **Lists**: `useListsDerivedData.js`, repository
- **Notifications**: controller, derived data, page, list component, CSS, repository, i18n
- **Profile**: page, feature-data, follow state, detail actions, aside/header/timeline, controllers, CSS, i18n
- **Settings**: page, controller, feature-data (removed `settings.rails.js`)
- **Posts**: pagination, detail panel, composer, postDetailApi
- **UI**: NavigationSidebar
- **i18n**: en/es/fr locales for explore, profile, history, notifications

## New files

- `src/api/pagination.js`
- `src/features/explore/hooks/*`
- `src/features/explore/model/exploreTabs.js`
- `src/features/forums/repositories/forums.api.js`
- `src/features/posts/pagination/postPaginationLimits.js`
- `src/interfaces/Forums/hooks/useForumsRepositoryData.js`
- `src/interfaces/Profile/feature-data/profile.timeline.api.js`
- `src/interfaces/Profile/parts/ProfileTimeline/ProfileTimeline.module.css`
- `src/interfaces/Notifications/parts/NotificationsList/NotificationsList.module.css`

## Deleted files

- `src/components/posts/detailPanel/parts/PostDetailAside/postDetailAsideModel.js`
- `src/interfaces/Settings/feature-data/settings.rails.js`

## Tests

- Baseline: 16 failing suites / 36 failing tests (pre-existing).
- After changes: same baseline count; no new regressions introduced.
- Lint: only pre-existing `no-console` in `httpClient.js:34`.
