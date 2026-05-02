# Migration Notes

This file keeps only migration decisions that are still useful when reviewing the current codebase.

## Next App Router Is The Only Runtime

The project no longer keeps a CRA or React Router runtime path. The active runtime is Next App Router under `app/**`, backed by route shells and helpers under `src/app/next/**`.

Removed historical paths:
- no `/legacy` route;
- no `BrowserRouter`, `react-router-dom`, or `react-scripts`;
- no handoff helpers from the previous runtime;
- no `legacyFeedNavigation`, `feedNavigationLegacyCompat`, or `openFeedEntity` runtime modules.

Current routing responsibilities:
- page entrypoints stay in `app/**`;
- route composition and client route hosts stay in `src/app/next/routing/**`;
- feed detail/media paths are centralized in `FeedRouteService`;
- return paths use the navigation contract helpers instead of manual path strings.

## Feed Routing

Feed behavior is declared through:
- `FeedBehaviorContract`;
- `FeedInteractionRouter`;
- `FeedRouteService`;
- one adapter per view.

## Residual Checks

When changing routing or feed navigation, verify:
- deep links for detail and media in home, forums, profile, lists, history, search, and trend views;
- `returnTo` and non-media return paths;
- scroll restoration when closing detail/media.
