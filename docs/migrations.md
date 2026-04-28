# Migration Notes

This file keeps only migration decisions that are still useful when reviewing the current codebase.

## Next App Router Is The Only Runtime

The project no longer keeps a CRA or React Router runtime path. The active runtime is Next App Router under `app/**`, backed by route shells and helpers under `src/app/next/**`.

Historical compatibility removed:
- no `/legacy` route;
- no `BrowserRouter`, `react-router-dom`, or `react-scripts`;
- no legacy handoff helpers;
- no `legacyFeedNavigation`, `feedNavigationLegacyCompat`, or `openFeedEntity` runtime modules.

Current routing responsibilities:
- page entrypoints stay in `app/**`;
- route composition and client route hosts stay in `src/app/next/routing/**`;
- feed detail/media paths are centralized in `FeedRouteService`;
- return paths use the navigation contract helpers instead of manual path strings.

## Feed Registry Migration

Feed views do not register view-specific handlers with `registerInteractionHandlers`.

Current feed behavior is declared through:
- `FeedBehaviorContract`;
- `FeedInteractionRouter`;
- `FeedRouteService`;
- one adapter per view.

`FeedInteractionContext` still exposes `registerInteractionHandlers` as a compatibility API for mounted legacy consumers and regression tests. It must not be used by feed views to decide card, media, profile, or detail behavior.

## Residual Checks

When changing routing or feed navigation, verify:
- deep links for detail and media in home, forums, profile, lists, history, search, and trend views;
- `returnTo` and non-media return paths;
- scroll restoration when closing detail/media;
- that no feed view imports or calls `registerInteractionHandlers`.
