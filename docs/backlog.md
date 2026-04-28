# Product And Architecture Backlog

This file consolidates loose notes that are ideas, not current architecture contracts.

## Product Ideas

- Live streams after backend support exists.
- Better previews for attached links in news and opinion posts.
- Secondary option menus for news, comments, profiles, and forums.
- More complete settings, including language controls.
- Rework Lists so it can save more entity types; current lists may become a subview.
- Improve aside blocks and make their actions functional.
- Review community notes.
- Consider whether Following should remain a top-level sidebar entry.
- Audit fallback labels and exceptions that are not fully internationalized.

## Trust And Verification

- User reputation and dynamic visibility.
- Source reliability labels and extra context.
- Collaborative verification with specialized roles or challenges.
- Image/video authenticity analysis.
- Require each news item to include media or a verification link. This is currently implemented as a product rule.
- Add a mechanism for users to contribute corrections or verification material distinct from comments.
- Explore AI summaries for verified related news clusters, preserving links to source news.

## Architecture Investigation Themes

- Keep shared code honest: if a shared helper is used by only one view/component, move it closer to that owner.
- Consolidate duplicated data decorators and selectors.
- Prefer clear ownership over tiny ceremonial files.
- Keep public barrels only where they improve import boundaries.
