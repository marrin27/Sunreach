# Phase 5 vocabulary audit

This migration intentionally preserves the frontend compatibility boundary:

- `Feed` remains the canonical name for ordered timelines, lists, and collection semantics.
- `Post` is the compatibility alias for the singular content entity and its route/detail/reaction UI vocabulary.
- Transport paths, persisted fields, and deep links remain focused on `/feeds`, `feedId`, and feed route metadata; those are out of scope for this frontend-only migration.

## Audit checklist

When reviewing remaining references, classify each as one of:

1. `post-entity`: individual content semantics that should be expressed as `Post` in the frontend.
2. `timeline-feed`: ordered collection/timeline semantics that should remain `Feed`.
3. `transport-compatibility`: backend or mock field names that intentionally stay `feed`.
4. `persistence-compatibility`: stored IDs, fixture names, or serialized data that must not be renamed in this phase.
5. `general-english`: ordinary language use of "feed" that is not a technical or semantic reference.

## Guardrail

Do not bulk-replace `feed` with `post` across the repo. Only rename symbols or test labels that describe a single content item or its direct UI adapter boundary, while leaving timeline and transport names intact.
