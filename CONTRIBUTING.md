# Contributing to PROJECT_NAME

Thank you for your interest in contributing to PROJECT_NAME.

This project is currently the frontend of a larger social news platform. The backend has not been implemented yet, so the application uses local JSON files to simulate server data.

The main goal is to build a clean, accessible, scalable and maintainable frontend that can later be connected to a real backend API.

---

## Ways to Contribute

You can contribute in several ways:

- Fix bugs
- Improve documentation
- Improve UI components
- Improve responsive design
- Improve accessibility
- Improve internationalization
- Add or improve tests
- Refactor repeated logic
- Improve mock data organization
- Prepare services for future API integration
- Report issues clearly
- Suggest new features

---

## Before You Start

Before working on an issue or feature:

1. Check if there is already an open issue.
2. Read the project documentation.
3. Make sure your change fits the current scope of the project.
4. Keep the frontend/backend separation in mind.
5. Avoid introducing unnecessary dependencies.

---

## Development Setup

Clone the repository:

```bash
git clone REPOSITORY_URL
cd PROJECT_NAME
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

---

## Branch Naming

Use clear branch names.

Recommended format:

```txt
type/short-description
```

Examples:

```txt
feature/language-settings
fix/feed-card-layout
docs/update-readme
refactor/mock-data-service
accessibility/improve-keyboard-navigation
```

Recommended branch types:

```txt
feature
fix
docs
refactor
test
accessibility
i18n
chore
```

---

## Commit Messages

Use clear and descriptive commit messages.

Recommended format:

```txt
type: short description
```

Examples:

```txt
feat: add language selector to settings page
fix: correct feed card spacing on mobile
docs: update mock data documentation
refactor: move post loading logic to data service
a11y: improve focus styles on navigation menu
```

Common types:

```txt
feat      New feature
fix       Bug fix
docs      Documentation only
style     Formatting or visual-only changes
refactor  Code change without feature or bug fix
test      Tests
chore     Maintenance
a11y      Accessibility improvement
i18n      Internationalization improvement
```

---

## Pull Request Guidelines

Before opening a pull request:

- Make sure the application runs locally.
- Make sure your code is readable.
- Remove unused code.
- Avoid unrelated changes.
- Update documentation if necessary.
- Add screenshots for visual changes when possible.
- Explain what problem your pull request solves.

A good pull request should include:

```txt
Summary:
- What changed?

Reason:
- Why was this change needed?

Testing:
- How was it tested?

Screenshots:
- Add screenshots for UI changes, if applicable.
```

---

## Code Style

General guidelines:

- Keep components small and focused.
- Avoid duplicating logic.
- Prefer readable code over clever code.
- Use meaningful names.
- Keep data access separated from UI components.
- Avoid hardcoding mock data inside components.
- Avoid adding dependencies unless clearly justified.

---

## Frontend Architecture Guidelines

The UI should not depend directly on the final backend implementation.

When possible:

- Keep mock data access inside services or adapters.
- Avoid importing JSON files directly into many components.
- Create reusable functions for loading posts, users, comments and feeds.
- Keep components focused on rendering.
- Keep business logic outside presentational components.

Example idea:

```txt
components/PostCard.jsx
services/postService.js
mock-data/posts.json
```

The component should use a service function instead of directly depending on the JSON file.

---

## Mock Data Guidelines

Mock data should simulate future backend responses.

When adding or editing mock data:

- Keep the structure consistent.
- Use realistic but fake data.
- Do not include real personal data.
- Do not include private credentials.
- Do not include copyrighted content unless allowed.
- Keep IDs stable.
- Document important data shape changes.

Read:

```txt
docs/MOCK_DATA.md
```

---

## Internationalization Guidelines

Only interface text should be translated.

Do not translate:

- User-generated posts
- Comments
- Usernames
- Feed data
- External article titles
- Mock content that represents future backend data

When adding new UI text:

- Do not hardcode visible text directly in components if the project already has i18n.
- Add the text to the corresponding translation files.
- Make sure the language selector affects the interface correctly.

Read:

```txt
docs/I18N.md
```

---

## Accessibility Guidelines

Accessibility improvements are welcome.

When adding or changing UI:

- Use semantic HTML.
- Ensure keyboard navigation works.
- Use accessible labels for form controls.
- Keep visible focus styles.
- Check color contrast.
- Avoid relying only on color to communicate meaning.
- Add alternative text to meaningful images.
- Respect reduced motion preferences when animations are used.

Read:

```txt
docs/ACCESSIBILITY.md
```

---

## Reporting Bugs

When reporting a bug, include:

- Clear title
- Steps to reproduce
- Expected behavior
- Actual behavior
- Screenshots, if useful
- Browser and operating system
- Additional context

---

## Suggesting Features

When suggesting a feature, include:

- What problem it solves
- Who benefits from it
- Basic user flow
- Possible edge cases
- Whether it affects accessibility, i18n or mock data

---

## Review Process

Pull requests may be reviewed for:

- Correctness
- Maintainability
- Accessibility
- Responsiveness
- Code quality
- Consistency with project architecture
- Documentation updates

Changes may be requested before merging.

---

## License

By contributing to this project, you agree that your contributions will be licensed under the same license as the project.
