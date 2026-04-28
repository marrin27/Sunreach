# Architecture Notes

This document captures current project decisions. Historical reports were condensed here when their full file no longer matched the codebase.

## Runtime And Routing

- Next App Router under `app/**` is the only runtime.
- Route/page wrappers live in `src/app/next/routing/**`.
- Feed detail, media, scope, and return path building belongs in `FeedRouteService` and navigation contract helpers.
- Do not reintroduce legacy route wrappers or per-view manual URL builders.

## Interface Structure

- Interfaces should follow `{View}.page.jsx`, `{View}.module.css`, `logic/`, `feature-data/`, and `parts/` when the view is large enough.
- Interfaces must not import other interfaces.
- Shared code belongs in `shared/` only when it is actually reused across views or components.
- Reusable composed UI belongs in `components/`.
- Barrels are acceptable when they provide a stable public import surface; avoid barrels that exist only from inertia.

## Layout And Scroll

- `contentRegion` is the real app scroll container.
- Do not add competing `height`, `overflow`, or width constraints around the three-column layout.
- Main-column width and aside width are governed by `ThreeColumnLayout.module.css`.
- Sticky headers must live in the scroll tree that owns their scrolling context.
- Avoid intermediate `overflow: hidden` or extra scroll containers unless the component explicitly owns its own scroll.

## Composition And Scroll Stability

- Do not use `contain: paint` in scrolling views.
- Do not apply `transform: translateZ(0)`, `will-change`, or `backface-visibility` to small interactive elements, actions, CTAs, or large layout wrappers without a measured reason.
- If a real rendering problem requires layer promotion, promote one clear level only and document why.

## Feed And Media

- Feed semantics are declared by adapters through `FeedBehaviorContract`; `FeedItemList` receives explicit props.
- `FeedInteractionRouter` resolves card, media, profile, and action interactions.
- `FeedMediaViewer` is the active full-screen media viewer.
- `FeedVideoPlayer` handles inline/viewer playback and sync state.
- Media normalization belongs in `components/feeds/shared/media/normalizeMediaItem.js`.
- `NewsDetailPanel` is kept as the public news-specific detail wrapper over the generic `FeedDetailPanel`.

## Accessibility Baseline

- Images and media need meaningful `alt`/labels or a translated fallback.
- Modals and media overlays must manage focus and expose close controls.
- Keyboard navigation must work for sidebar, feeds, media viewer, comments, and modals.
- Respect `prefers-reduced-motion`.
- Video captions and autoplay controls should be added when backend/media metadata supports them.

## Known Architecture Debt

- `FeedDetailPanel` and `Home.page` still have relatively wide state/prop surfaces; future refactors should prefer local providers or shared contexts when data crosses multiple levels.
- Some pure render helpers still use `.jsx` names even when they are not components.
- CSS composition hints such as `will-change` should be reviewed before broad layout or scroll changes.
- Some feature-data modules still mix UI configuration and repository-facing data; move domain logic toward repositories/selectors when touching those areas.
