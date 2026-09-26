# Plan: Update external files (outside src/) to use "post" terminology

## Scope
Update files in the project root, `scripts/`, `collections/`, `docs/`, and `plans/` directories to use "post" instead of "feed" terminology, while preserving intentional backend-compatibility names.

## Files to Update

### 1. Scripts (data generators) - Update comments & variable names
- `scripts/generate-posts.js` - Update comments referring to "feed/post", output example `> feeds.json` → `> posts.json`
- `scripts/generate-comments.js` - Rename `feedId` → `postId` in variable names, comments, and usage
- `scripts/generate-list-posts.js` - Rename `feed`/`feeds` → `post`/`posts` in variable names, comments, and file name reference
- `scripts/generate-post-interactions.js` - Rename `feedId` → `postId`, `feeds` → `posts` in variable names and comments
- `scripts/generate-reports.js` - Rename `feedId` → `postId` in variable names
- `scripts/renameFeedCode.mjs` → `scripts/renamePostCode.mjs` (rename file)
- `scripts/renameFeedUnderscore.mjs` → `scripts/renamePostUnderscore.mjs` (rename file)

### 2. Documentation - Update terminology
- `docs/ARCHITECTURE.md` - Update "Post and feed vocabulary" section, replace legacy feed references
- `docs/MOCK_DATA.md` - Update references to `feedDocument.repository.mock.js` → `postDocument.repository.mock.js`, `feedDetailApi.js` → `postDetailApi.js`
- `docs/phase-5-vocabulary-audit.md` - Update feed references to post
- `docs/phase-6-deprecation-review.md` - Update classification examples from feed to post
- `CONTRIBUTING.md` - Line 77: `fix/feed-card-mobile-spacing` → `fix/post-card-mobile-spacing`

### 3. Plans - Mark as complete
- `plans/post-to-post-rename-plan.md` - Add completion note
- `plans/feed-code-rename-plan.md` - Add completion note

### 4. Collections Data Guide - NO CHANGES
Per `collections/DATA_GUIDE.md` lines 77-79: "The collection and relationship names remain `feeds` and `feedId` for backend seed/import compatibility; they must not be bulk-renamed as part of the frontend vocabulary migration."
- `collections/DATA_GUIDE.md` - **KEEP AS-IS** (intentional backend compatibility)
- `collections/feeds.json`, `collections/feed_comments.json`, `collections/feed_interactions.json` - **KEEP AS-IS** (data files for backend compatibility)

### 5. Config files - NO CHANGES NEEDED
- `vite.config.mjs` - Only has `@collections` alias, no specific feed references
- `jest.config.js` - Only has `@collections` alias, no specific feed references

## Exclusions (do NOT change)
- `collections/` JSON data files (backend compatibility)
- `collections/DATA_GUIDE.md` (explicitly documents backend compatibility)
- `src/components/feedback/**` (unrelated user feedback feature)
- `src/features/posts/repositories/index.js` (alias barrel - keep feed-prefixed aliases)
- `src/components/posts/index.js` (alias barrel - keep feed-prefixed aliases)

## Verification
1. `grep -ri "feed" --include="*.js" --include="*.jsx" --include="*.md" --include="*.mjs" scripts/ docs/ plans/ collections/DATA_GUIDE.md CONTRIBUTING.md` should only return:
   - Feedback feature references (unrelated)
   - Backend compatibility references in DATA_GUIDE.md (intentional)
2. All generate-* scripts use "post" terminology consistently
3. Documentation reflects current "post" vocabulary