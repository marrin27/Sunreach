# Scaffold Policy for 3-Column Screens

## General Rule (mandatory)

All 3-column views must use `AppThreeColumnScreen` as the single source of truth for:

- `layoutStyles.page`
- `layoutStyles.layout`
- `layoutStyles.contentRegion`
- `AppThreeColumnScreen.module.css` (`threeColumnLayout`, `threeColumnMain`, `threeColumnAside`, `threeColumnAsideInner`)

This prevents scroll/sticky/width divergences between interfaces.

## Documented Exceptions (temporary)

Manual mounts are only allowed when there is an explicit technical reason:

1. **`Explore` and its variants**  
   Maintain their own composition due to explore-specific navigation/rail differences.
2. **`Profile`**  
   Has a conditional double shell (profile found/not found) and modals coupled to the current layout.
3. **`FeedDetailPanel` with `withThreeColumnLayout`**  
   Reuses embedded structure to open detail outside standard routes.

If an exception is no longer needed, it must be migrated to `AppThreeColumnScreen`.
