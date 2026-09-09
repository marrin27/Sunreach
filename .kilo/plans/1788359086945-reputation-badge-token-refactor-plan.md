# Plan: Reputation Badge Token Refactoring

## Context

The recent "developing" reputation badge fix (Task 5) is a **patchwork solution** that violates DRY principles:

| Problem | Location | Impact |
|---------|----------|--------|
| Hardcoded hex values `#7c3aed` / `#a78bfa` | `ReputationBadge.module.css:43,47` | Breaks token system; any color change requires editing component CSS |
| Bypasses `--color-info` token | Lines 42-47 | `--color-info` exists (`#7c3adb` light / `#a78bfa` dark) but not used for "developing" |
| CSS Modules `:global()` hack | Line 46 | Attribute selector scoping workaround; fragile across theme changes |
| Token inconsistency | Light theme | `--color-info` = `#7c3adb` vs hardcoded = `#7c3aed` (4px hue shift) |

The fix works and is tested, but it's a **technical debt** that should be resolved alongside the design token system.

## Goal

Replace hardcoded values with a proper semantic token (`--color-reputation-developing`) that follows the existing token naming convention, removes the `:global()` hack, and aligns with the design system.

## Research Plan

### Phase 1: Audit the Design Token System (30 min)
- [ ] Locate where `--color-info`, `--color-success`, `--color-warning` are defined
- [ ] Map all existing semantic tokens and their light/dark values
- [ ] Identify the token naming convention (`--color-{category}-{variant}`)

### Phase 2: Trace All "developing" Usages (20 min)
- [ ] `grep -r "developing" src/` — find all status references
- [ ] Verify `NEWS_REPUTATION_STATUS.DEVELOPING` is the only domain using this status
- [ ] Check opinion integrity statuses for similar patterns

### Phase 3: Evaluate CSS Variable Scoping (15 min)
- [ ] Confirm CSS Modules + `:global()` interaction
- [ ] Test if `var(--color-*)` works inside attribute selectors without `:global()`

### Phase 4: Design Token Proposal (15 min)
- [ ] Propose `--color-reputation-developing` (light/dark) in token file
- [ ] Ensure it follows existing naming (`--color-reputation-verified`, etc. if they exist)

## Technical Strategy

### Step 1: Add Semantic Token (Source of Truth)
```css
/* In global token file (e.g., src/styles/tokens.css or :root in index.css) */
:root {
  --color-reputation-developing: #7c3aed;
}
[data-theme="dark"] {
  --color-reputation-developing: #a78bfa;
}
```

### Step 2: Replace Hardcoded Values in Component CSS
```css
/* ReputationBadge.module.css */
.statusLabel[data-severity="info"][data-status="developing"] {
  color: var(--color-reputation-developing);
}

/* Remove the :global() hack entirely — attribute selector now works because
   the variable resolves at the element where the class is applied */
```

### Step 3: Align `--color-info` if Needed
- If `--color-info` (`#7c3adb`) ≠ developing purple (`#7c3aed`), decide:
  - Keep both as separate tokens (different semantics)
  - Or unify if they represent the same brand purple

### Step 4: Add Token Documentation
- Update token registry/docs with `--color-reputation-*` family
- Add lint rule: forbid hardcoded hex in component CSS modules

### Step 5: Regression Tests
- Visual regression: light/dark mode for all reputation statuses
- Unit test: `ReputationBadge` renders `data-status="developing"` → computes `var(--color-reputation-developing)`

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Token file location unknown | Low | Medium | Search for `--color-success`, `--color-warning` — they're in the same file |
| Other components hardcode same colors | Medium | High | Run `grep -r "#7c3aed\|#a78bfa" src/` |
| CSS Modules scoping breaks variable | Low | Medium | Test in isolation first; `var()` resolves at use site, not definition site |

## Rollout Order

1. Audit token system (Phase 1)
2. Trace all "developing" usages (Phase 2)
3. Add `--color-reputation-developing` to token file
4. Update `ReputationBadge.module.css` to use token
5. Remove `:global()` hack
6. Run full test suite
7. Visual verification in light/dark mode

## Validation

- `npm test -- --testPathPatterns='ReputationBadge'` — all pass
- `npm run build` — succeeds
- Manual check: badge color matches `--color-reputation-developing` in both themes