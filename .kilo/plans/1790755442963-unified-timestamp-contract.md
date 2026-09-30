# Unified Timestamp Contract (`publishedAt` / `updatedAt`)

## 0. Objective

Replace the current multi-source, fallback-heavy timestamp logic with a single
canonical contract: every content entity carries exactly **two** timestamp
attributes — `publishedAt` (when it became visible) and `updatedAt` (last
modification) — with **no fallback chains between parallel attributes**.
Missing values resolve to `null`, never to another field's value.

## 0b. Decisions already confirmed

| Decision | Value |
|---|---|
| Canonical attribute names | `publishedAt`, `updatedAt` |
| Fields to **remove** | `createdAt`, `newsedAt` |
| Fallback behavior | None. `null` when absent. |
| Comments & notifications | Option A — extend `publishedAt` to both |
| Profile `joined` | Kept as its own user attribute, untouched |

## 1. Target end-state

```
Raw collections (persistence layer)
  posts.json         → publishedAt | null,  updatedAt
  post_comments.json → publishedAt | null,  updatedAt
  notifications.json → publishedAt | null,  updatedAt
  users.json         → joined (unchanged)

Normalized UI entities
  news / comment / notification / page
                    → publishedAt | null,  updatedAt | null
                    → NO newsedAt, NO createdAt anywhere
```

## 2. File map

### 2.1 Data layer

| File | Change |
|---|---|
| `collections/posts.json` | Drop `createdAt`. Keep `publishedAt`, `updatedAt`. |
| `collections/post_comments.json` | Drop `createdAt`. Add `publishedAt` (= creation time). Keep `updatedAt`. |
| `collections/notifications.json` | Add `publishedAt` (time the event fired), `updatedAt`. |
| `scripts/data_generators/generate-posts.js` | Drop `createdAt`; keep `publishedAt`/`updatedAt`. |
| `scripts/data_generators/generate-comments.js` | Drop `createdAt`; add `publishedAt`; keep `updatedAt`. |
| `scripts/data_generators/generate-notifications.js` | Add `publishedAt`/`updatedAt`. |

### 2.2 Contract layer

| File | Change |
|---|---|
| `src/contracts/dateResolution.js` | Rewrite `resolveNewsedAt` → `resolvePublishedAt(entry)` returning `entry.publishedAt ?? null`. Delete the `newsedAt`/`publishedAt`/`createdAt` fallback chain. Rename `withNewsedAt` → `withPublishedAt`, `toNewsTimestamp` → `toPublishedTimestamp`. Update JSDoc. |
| `src/contracts/normalizers.js` | Replace `withNewsedAt(...)` calls with `withPublishedAt(...)`. |
| `src/contracts/index.js` | Re-export renamed functions. |

### 2.3 Repository adapters (single-source the resolution)

| File | Change |
|---|---|
| `src/dataSource/canonicalPosts.js` | `adaptCanonicalCommentToMockComment`: `publishedAt: comment.publishedAt ?? comment.createdAt ?? null`, drop the `createdAt ?? updatedAt` chain. `adaptCanonicalPostToMockNews`: keep `publishedAt ?? createdAt ?? null`. |
| `src/features/posts/repositories/postEnvelopeAdapter.js` | Line 60: `publishedAt: entity.publishedAt ?? item.publishedAt ?? null` — drop `newsedAt` fallbacks. Line 71: remove the `newsedAt` key. |
| `src/features/posts/repositories/postPaginationApi.js` | `adaptComment`: `publishedAt: comment.publishedAt ?? comment.createdAt ?? null`, drop the `createdAt ?? updatedAt ?? newsedAt` chain and the `newsedAt` key. |
| `src/features/posts/repositories/postDetailApi.js` | Replace `newsedAt: createdAt` with `publishedAt` from the record. |
| `src/features/posts/repositories/postDocument.repository.mock.js` | Align `newsedAt` → `publishedAt` derivations. |

### 2.4 UI consumers

| File | Change |
|---|---|
| `src/interfaces/Notifications/feature-data/notifications.selectors.js` | `resolveNewsedAt(notification)` → `notification.publishedAt ?? null`. |
| `src/interfaces/Home/feature-data/home.selectors.js` | Same swap in all 3 call sites. |
| `src/features/forums/repositories/forums.homePost.js`, `forums.helpers.js` | Swap `resolveNewsedAt` → `resolvePublishedAt`. |
| `src/interfaces/Profile/hooks/useProfileDetailActions.js` | Line 118: `newsedAt: profile.joined` → `publishedAt: profile.joined ?? null`. |
| `src/features/lists/repositories/addNewsToList.repository.js` | `sortByRecency` uses `toNewsTimestamp` → `toPublishedTimestamp`. |

### 2.5 Schema / tests

| File | Change |
|---|---|
| `src/contracts/__tests__/dateContract.test.js` | Rewrite for `resolvePublishedAt` / `withPublishedAt` / `toPublishedTimestamp`. Assert `null` (never fallback). |
| `src/contracts/__tests__/normalizers.test.js` | Assert normalized entities have `publishedAt`, no `newsedAt`/`createdAt`. |
| `src/contracts/__tests__/hydration.test.js` | Unaffected (no timestamp logic) — no change. |
| `src/dataSource/__tests__/schemaGovernance.contract.test.js` | Add `newsedAt` and `createdAt` to `FORBIDDEN_LEGACY_FIELDS`. Assert comments now carry `publishedAt`. Adjust `expectPostPageContract` (pages keep `createdAt`/`updatedAt`/`publishedAt` — verify intent). |
| `src/dataSource/__tests__/canonicalPosts.test.js` | Assert `result.publishedAt` instead of `result.newsedAt`. |
| Various `*.selectors.test.js`, `*.api.test.js`, `*.test.js` | Swap `newsedAt` fixtures → `publishedAt`. |

## 3. Phased rollout

**Phase 1 — Contract core (low risk, reversible)**
- Rewrite `dateResolution.js` + its test.
- Update `normalizers.js` + `index.js`.
- Run `dateContract.test.js` + `normalizers.test.js`.

**Phase 2 — Data + adapters**
- Migrate the 3 collections and 3 generators.
- Update the 4 repository adapters.
- Run `schemaGovernance.contract.test.js` + `canonicalPosts.test.js`.

**Phase 3 — UI consumers + selectors tests**
- Swap all `resolveNewsedAt`/`toNewsTimestamp` call sites.
- Run selectors + api + entities test suites.

**Phase 4 — Integration**
- `npm run build`, full test suite, lint.

## 4. Validation gates

Per phase, run the relevant Jest suites plus `npm run build`. Gate criteria:
zero `newsedAt`/`createdAt` references remain in `src/` (grep), and all listed
suites pass.

## 5. Rollback

Every phase is a self-contained diff. If Phase 2 breaks something, revert to
the last green commit before that phase — the contract core (Phase 1) is
independent and stable on its own. No data migration is destructive: fields are
removed, not mutated, so old consumers reading `newsedAt` would simply see
`undefined`, not corrupt data.