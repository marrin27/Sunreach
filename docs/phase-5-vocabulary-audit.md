# Phase 5 vocabulary audit (COMPLETED)

This migration replaced `feed` terminology with `post` throughout the frontend codebase.

- `Post` is the canonical name for the singular content entity and its route/detail/reaction UI vocabulary.
- `Post timeline` is the canonical name for ordered timelines, lists, and collection semantics (Home, Following, History, forum streams).
- Transport paths, persisted fields, and deep links use `post` terminology in the frontend.

## Audit checklist

When reviewing references, classify each as one of:

1. `post-entity`: individual content semantics expressed as `Post` in the frontend.
2. `post-timeline`: ordered collection/timeline semantics expressed as `Post timeline`.
3. `transport-compatibility`: backend or mock field names that use `post` terminology.
4. `persistence-compatibility`: stored IDs, fixture names, or serialized data.
5. `general-english`: ordinary language use of "post" that is not a technical or semantic reference.

## Guardrail

All frontend code and documentation uses `post` terminology. Backward-compatibility aliases have been removed.

---

**Status**: Migration complete. Internal codebase uses `Post` for content entities and `Post timeline` for collections. No backward-compatibility aliases remain.
