# Mock Data

This project still uses local JSON files for flows whose backend endpoint has
not been integrated yet.

Mock data remains useful during the transition to real API integration, but it
must not hide failures for endpoints that are already treated as real backend
contracts.

---

## Purpose

Mock data allows the frontend to progress without waiting for the backend.

It helps with:

- Building UI components
- Testing page layouts
- Simulating feeds
- Simulating users
- Simulating comments
- Testing empty states
- Testing error states
- Designing future API response shapes

---

## Important Rule

Mock data should simulate backend data, but it should not become part of the UI logic.

Components should avoid importing JSON files directly when possible.

Recommended:

```txt
Component -> Service -> Mock Data
```

Not recommended:

```txt
Component -> Mock Data
```

---

## Suggested Structure

Example:

```txt
mock-data/
├── users.json
├── posts.json
├── comments.json
├── feeds.json
├── settings.json
├── notifications.json
└── reports.json
```

The real structure may be different depending on the project.

---

## Data Guidelines

Mock data should be:

- Consistent
- Predictable
- Easy to understand
- Similar to future API responses
- Safe to publish in an open-source repository

Mock data should not include:

- Real personal data
- Real private emails
- Real credentials
- Real access tokens
- Private URLs
- Sensitive information
- Copyrighted content without permission

---

## Example User Object

```json
{
  "id": "user_001",
  "username": "demo_user",
  "displayName": "Demo User",
  "avatarUrl": "/assets/avatars/demo-user.png",
  "bio": "Frontend demo user.",
  "verified": false,
  "createdAt": "2026-01-01T10:00:00Z"
}
```

---

## Example Post Object

```json
{
  "id": "post_001",
  "authorId": "user_001",
  "type": "news",
  "content": "This is a simulated news post used for frontend development.",
  "media": [
    {
      "type": "image",
      "url": "/assets/mock/news-image-001.jpg",
      "alt": "Example image used as mock content"
    }
  ],
  "sourceUrl": "https://example.com/source",
  "createdAt": "2026-01-01T12:00:00Z",
  "stats": {
    "likes": 24,
    "comments": 5,
    "shares": 3
  }
}
```

---

## Example Comment Object

```json
{
  "id": "comment_001",
  "postId": "post_001",
  "authorId": "user_002",
  "content": "This is a simulated comment.",
  "createdAt": "2026-01-01T12:30:00Z"
}
```

---

## IDs

Use stable and readable IDs.

Recommended examples:

```txt
user_001
post_001
comment_001
feed_001
notification_001
```

Avoid random IDs unless the project specifically needs to test that behavior.

---

## Dates

Use ISO 8601 date strings.

Recommended:

```txt
2026-01-01T12:00:00Z
```

Avoid inconsistent date formats.

---

## Media

Mock media should be safe to publish.

Use:

- Local placeholder images
- Public domain assets
- Generated assets owned by the project
- Simple SVG placeholders
- Empty media states when needed

Do not use copyrighted images without permission.

---

## Simulating API Behavior

Mock services may simulate asynchronous behavior.

Example:

```js
export async function getPosts() {
  return posts;
}
```

A delay can be added only when useful for testing loading states.

Example:

```js
export async function getPosts() {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return posts;
}
```

Avoid unnecessary artificial delays in normal development.

---

## Future Migration to Backend

When the backend is implemented, mock services should be replaced or adapted.

Current:

```txt
postService -> posts.json
```

Future:

```txt
postService -> GET /posts
```

The UI should not require major changes if the service layer is well designed.

---

## Adding New Mock Data

When adding new mock data:

1. Keep the structure consistent.
2. Document new fields when necessary.
3. Update related services.
4. Update affected UI states.
5. Avoid private or sensitive information.
6. Consider empty, loading and error states.
