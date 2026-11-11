# Architecture

This document explains the current frontend architecture of Sunreach and the intended direction for future development.

---

## Overview

Sunreach is transitioning from local mock repositories to real backend
endpoints. Some flows already call the backend and other flows still use local
data while their endpoints do not exist.

### Post vocabulary

The frontend uses the following concept:

- **Post:** one published `news` or `opinion` entity, including its comments,
  reactions, media, and nested pages.

The current backend and mock contracts retain legacy names such as `/posts`,
`postId`, and `postRouteParams`. Those names are compatibility contracts.

The architecture must make each transition explicit: a real endpoint replaces
the equivalent frontend simulation at its data boundary, while temporary mock
responsibilities stay documented in `docs/BACKEND_TODO.md`.

---

## Main Principle

The main architectural principle is separation of concerns.

The application should avoid mixing:

- UI rendering
- Data loading
- Business rules
- Mock data structure
- Future API integration logic

A component should not need to know whether the data comes from mock data, an
API endpoint or another data source.

The directory structure must also reveal ownership. A developer should be able
to locate where a responsibility is added, changed or removed from directory
names, file names and file contents without relying on project history.

---

## Suggested Layers

The frontend can be organized into these layers:

```txt
UI Layer
Application Logic Layer
Data Access Layer
Mock Data Layer
```

---

## UI Layer

The UI layer contains visual components and pages.

Examples:

```txt
src/components/
src/interfaces/
src/layout/
```

Responsibilities:

- Render interface elements
- Receive data through props or hooks
- Trigger user actions
- Show loading, empty and error states
- Stay as reusable as possible

The UI layer should not directly depend on the exact mock JSON structure when avoidable.

---

## Application Logic Layer

This layer contains hooks, state management and view logic.

Examples:

```txt
src/hooks/
src/application/        (view state, providers)
src/features/*/contexts/
```

Responsibilities:

- Manage component state
- Connect UI with services
- Handle view-specific behavior
- Encapsulate reusable frontend logic

---

## Data Access Layer

This layer is responsible for retrieving and preparing data.

Examples:

```txt
interfaces/{View}/feature-data/{view}.api.js
features/{domain}/repositories/
api/httpClient.js
```

Responsibilities:

- Load mock JSON data
- Prepare data for the UI
- Simulate future API functions
- Centralize data access
- Make future backend integration easier

Example:

```js
// interfaces/Home/feature-data/home.api.js
export async function listNews() {
  // Mock mode may read local data.
  // Real mode calls the post endpoint.
}
```

The UI should call the data boundary instead of importing mock datasets or
transport clients directly.

Placement rules:

- An endpoint used only by one interface lives in that interface `feature-data/`
  directory.
- A domain contract shared by unrelated interfaces lives under the owning
  `features/{domain}/` repository or module.
- Generic selectors and repositories do not absorb view-specific endpoints just
  because they use the same entity.

---

## Mock Data Layer

This layer contains local JSON files that simulate backend responses.

Examples:

```txt
collections/
src/dataSource/
*.mock.js
```

Responsibilities:

- Simulate users
- Simulate posts
- Simulate comments
- Simulate post lists
- Simulate settings
- Simulate notifications

Mock data should be realistic enough to test UI behavior, but it must not include real personal data.

---

## Future Backend Integration

When the backend is implemented, the ideal migration path should be:

1. Keep most UI components unchanged.
2. Replace mock data services with API calls.
3. Add authentication and authorization logic.
4. Add real error handling.
5. Add loading states where necessary.
6. Add integration tests.

The frontend should be prepared for backend responses such as:

```txt
GET /posts
GET /posts/:id
GET /users/:id
GET /comments?postId=:id
GET /posts?source=home
GET /settings
```

This is only an example. Final API routes may be different.

---

## Recommended Data Flow

Example data flow:

```txt
Page
  -> Hook
    -> Service
      -> Mock JSON file
```

Future data flow:

```txt
Page
  -> Hook
    -> Service
      -> Backend API
```

This makes the migration from mock data to real backend easier.

---

## Domain contract notes

### Lists

- The backend owns the ordering of a list's posts. The frontend sends the selected sort criteria (`manual`, `recent`, `oldest`, `addedRecent`, `addedFirst`, `popular`) and renders the returned order without re-sorting.
- `GET /lists` returns each list with a denormalized `preview` (the same shape as a list post) and `newsCount`, so the overview does not load every list's posts.
- A list's posts load on demand from `GET /lists/{listId}/posts`. `newsLoaded` says whether those posts are in memory; it does not say whether counts or previews exist.
- Mock mode must follow the same contract, so switching a domain to real mode does not change the UI.

## Component Guidelines

Components should be:

- Small
- Reusable
- Easy to test
- Accessible
- Not tightly coupled to mock data
- Not responsible for API details

Example:

```txt
PostCard
PostList
UserAvatar
CommentItem
FeedTabs
SettingsPanel
LanguageSelector
AccessibilityControls
```

---

## State Management

Use local state when the state only affects one component.

Use shared state only when several unrelated components need the same data.

Avoid global state for everything.

Possible state categories:

```txt
Local UI state
Shared application state
Server/cache state
Settings state
Authentication state
```

Authentication state lives in the application auth layer and real protected
requests go through the shared HTTP client.

View/scroll memory is scoped by page key. Routed list and forum overview/detail
views use distinct page keys (for example `lists` vs `lists:{id}`) so each view
restores its own scroll and remembered state instead of sharing one snapshot.

---

## Error Handling

Even while using mock data, the UI should be designed to support:

- Loading states
- Empty states
- Error states
- Not found states
- Permission-related states in the future

Examples:

```txt
No posts available.
Unable to load comments.
User not found.
This content is no longer available.
```

---

## Performance Considerations

The project should avoid unnecessary rendering and large component trees.

Recommended practices:

- Split large components.
- Avoid unnecessary global state.
- Lazy-load heavy routes when useful.
- Optimize images and media.
- Avoid importing large mock datasets in unrelated components.
- Keep bundle size under control.

---

## Accessibility Considerations

Accessibility is part of the architecture, not an extra layer.

Components should be designed with:

- Semantic HTML
- Keyboard navigation
- Focus management
- Clear labels
- Reduced motion support
- Proper contrast
- Screen reader compatibility

---

## Internationalization Considerations

Internationalization should be centralized.

The application should not hardcode interface text across components.

Only static UI text should be translated.

User-generated content and mock data that represents backend data should not be translated by the frontend i18n system.
