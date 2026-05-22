# src/repositories

This folder defines the data access boundary consumed by the frontend.

## Current Layers

- `src/mockData/**`: canonical data from the simulated backend. Here live datasets, catalogs, and base domain structures; without selectors, normalizers, or hydration.
- `src/repositories/**`: access layer, composition, and derived functionality. The UI, hooks, contexts, and cross-cutting logic read/write here, not directly against `src/mockData`.
- `src/test-utils/**`: reserved for auxiliary fixtures and test utilities. If a dataset becomes the main source of the domain, it must leave here.
- `interfaces/**/feature-data/**` and local component configuration: view-owned
  data boundaries (local tabs, labels, visual order, UI toggles, selectors, and
  API calls used only by that interface).
- Do not use `feature-data` as a semi-source of global entities. If the data represents profiles, news, lists, or notifications, it must live in `src/mockData/**` and be exposed via `src/repositories/**` or `src/features/{domain}/repositories/**`.

## Difference with `src/features`

- `src/repositories/**` contains canonical global entities from the simulated backend and shared data contracts: profiles, news, opinions, cross-cutting normalization and hydration.
- `src/features/{domain}/repositories/**` contains access and composition of data specific to a particular feature when that feature is consumed from multiple areas of the app.
- `src/interfaces/{View}/feature-data/**` is for configuration, selectors, and
  data access contracts owned by a single view.

If logic is only consumed by one screen, it should not go up to `features` or `repositories`. If consumed by multiple screens or the application layer, it can live in `features`. If it represents a canonical global entity, it must live in `repositories`.

## Applied Rule

Large domain modules (`profiles`, `feed/opinions`, `feed/news`) keep only their canonical datasets, while hydration, normalization, selectors, and assembly live in `src/repositories/**`.

## Goal

Clearly separate canonical domain data, composition, and functionality in repositories, auxiliary fixtures, and feature-specific data.

When a real backend endpoint replaces a shared entity or domain contract, its
implementation changes within `src/repositories` or
`src/features/{domain}/repositories`. When the endpoint belongs only to one
view, its boundary lives in `src/interfaces/{View}/feature-data`.
