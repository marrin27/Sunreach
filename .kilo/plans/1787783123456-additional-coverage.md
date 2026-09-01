# Plan: Additional Core Logic Test Coverage

## Objective
Add tests for high-priority pure logic files that are not UI components and don't require React rendering.

## High Priority Files

### 1. `src/features/feeds/entities/news/normalizers.js`
- **What to test**: `buildNewsReputation`, `shiftNewsDates`, `resolveNewsDateOffset`, `NEWS_REFERENCE_DATE`
- **Complexity**: High (167 lines)
- **Test file**: `src/features/feeds/entities/news/__tests__/normalizers.test.js`

### 2. `src/components/feeds/opinion/pollState.js`
- **What to test**: Poll state management functions
- **Complexity**: High (324 lines)
- **Test file**: `src/components/feeds/opinion/__tests__/pollState.test.js`

### 3. `src/components/feeds/comments/hooks/threadUtils.js`
- **What to test**: Thread/comment utility functions
- **Complexity**: High (257 lines)
- **Test file**: `src/components/feeds/comments/hooks/__tests__/threadUtils.test.js`

### 4. `src/components/modals/FeedComposerModal/state/feedComposerDraft.js`
- **What to test**: Draft state management functions
- **Complexity**: High (197 lines)
- **Test file**: `src/components/modals/FeedComposerModal/state/__tests__/feedComposerDraft.test.js`

### 5. `src/components/feeds/detailPanel/utils/inlineMediaViewer.js`
- **What to test**: Media viewer construction logic
- **Complexity**: High (142 lines)
- **Test file**: `src/components/feeds/detailPanel/utils/__tests__/inlineMediaViewer.test.js`

## Medium Priority Files

### 6. `src/components/feeds/news/reputationState.js`
- **What to test**: Reputation state configuration
- **Complexity**: Medium
- **Test file**: `src/components/feeds/news/__tests__/reputationState.test.js`

### 7. `src/features/feeds/entities/news/reputationStatus.js`
- **What to test**: Reputation status constants and validators
- **Complexity**: Medium
- **Test file**: `src/features/feeds/entities/news/__tests__/reputationStatus.test.js`

### 8. `src/components/feeds/opinion/opinionFormatting.js`
- **What to test**: Opinion metadata formatting functions
- **Complexity**: Medium
- **Test file**: `src/components/feeds/opinion/__tests__/opinionFormatting.test.js`

### 9. `src/components/feeds/opinion/opinionIntegrityState.js`
- **What to test**: Opinion integrity state configuration
- **Complexity**: Medium
- **Test file**: `src/components/feeds/opinion/__tests__/opinionIntegrityState.test.js`

### 10. `src/components/menus/SecondaryOptionsMenu/secondaryMenuOptions.js`
- **What to test**: Menu construction logic
- **Complexity**: Medium
- **Test file**: `src/components/menus/SecondaryOptionsMenu/__tests__/secondaryMenuOptions.test.js`

## Low Priority Files (Constants Only)

| File | Test File |
|------|-----------|
| `src/config/env.js` | `src/config/__tests__/env.test.js` (exists) |
| `src/components/feeds/detailPanel/utils/feedDetailConstants.js` | `__tests__/feedDetailConstants.test.js` |
| `src/components/feeds/actions/actionsFactory.js` | `__tests__/actionsFactory.test.js` |
| `src/components/feeds/behavior/FeedBehaviorContract.js` | `__tests__/FeedBehaviorContract.test.js` |
| `src/components/feeds/behavior/feedBehaviorAdapterUtils.js` | `__tests__/feedBehaviorAdapterUtils.test.js` |
| `src/components/feeds/detailPanel/parts/FeedDetailAside/feedDetailAsideModel.js` | `__tests__/feedDetailAsideModel.test.js` |
| `src/components/modals/FeedComposerModal/config/feedComposerConfig.js` | `__tests__/feedComposerConfig.test.js` |
| `src/components/uiUtils/TagChip/tagChipConfig.js` | `__tests__/tagChipConfig.test.js` |
| `src/components/bars/ExploreSearchBar/ExploreSearchBar.helpers.js` | `__tests__/ExploreSearchBar.helpers.test.js` |
| `src/features/search/config/searchLimits.js` | `__tests__/searchLimits.test.js` |
| `src/features/feeds/entities/reputationSeverity.js` | `__tests__/reputationSeverity.test.js` |
| `src/features/lists/model/listLimits.js` | `__tests__/listLimits.test.js` |
| `src/features/lists/model/listFormatting.js` | `__tests__/listFormatting.test.js` |
| `src/features/lists/model/linkLabels.js` | `__tests__/linkLabels.test.js` |
| `src/features/user/model/userLimits.js` | `__tests__/userLimits.test.js` |

## Implementation Order

1. High priority files first (complex logic, highest risk)
2. Medium priority files (moderate complexity)
3. Low priority files (constants, simple validation)

## Validation

After implementation:
- Run `npx jest --runInBand` — all existing 810 tests must pass
- New tests must not require React rendering
