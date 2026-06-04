# Improvements and Roadmap for App Noticias

This document compiles improvement suggestions for the `app_noticias` frontend after the migration to Vite, React and React Router.

## Current Status

- **Development server:** Vite.
- **Tests:** Jest with Testing Library and `jest-environment-jsdom`.
- **Dependencies:** Vite, React 19 and React Router.
- **Architecture:** Modular, with clear separation between interfaces, components, route adapters, feature data and repositories.

## 1. Code Quality and Development Tools

- **Add ESLint and Prettier:** Currently no ESLint configured beyond custom scripts. Add standard React rules and Prettier for automatic formatting.
- **Gradual migration to TypeScript:** Start with shared contracts, repositories and reusable components.
- **Improve Jest coverage reporting:** Add coverage thresholds or reports once the current migration stabilizes.

## 2. Performance and Optimization

- **Lazy loading and code splitting:** Use `React.lazy()` and `Suspense` for heavy routed surfaces, feeds and modals.
- **Memoization:** Review large lists and feed cards for unnecessary re-renders.
- **Image and asset optimization:** Use native lazy loading, WebP/AVIF where possible, and compress static assets.
- **Bundle analysis:** Add a Rollup/Vite visualizer to inspect large chunks and split route-level code.

## 3. Security and Dependencies

- **Dependency audit:** Run `npm audit` regularly and handle vulnerabilities intentionally.
- **Security configuration:** Add CSP, HSTS and related headers at the static host or reverse proxy layer.
- **Input validation:** Keep local UX validation simple and delegate durable business rules to the external backend.

## 4. UX and Accessibility

- **Improve accessibility:** Continue keyboard, focus, contrast and semantic checks described in `docs/ACCESSIBILITY.md`.
- **Internationalization:** Complete missing translations in `src/i18n/` and keep visible UI text behind `t(...)`.
- **Responsive design:** Test main column, aside and detail panels across mobile and desktop.
- **Feedback and loading states:** Add skeletons or route-level loading states where external API latency appears.

## 5. Architecture and State

- **State management:** Keep Context colocated by minimum common subtree; consider a small store only if cross-domain state grows.
- **API and data:** Replace mock repositories with external API repositories as endpoints become available.
- **Route contracts:** Keep route builders centralized in `src/application/navigation/` and route rendering in `src/application/router/`.

## 6. Tests and CI/CD

- **Expand tests:** Add route integration coverage for React Router paths and feed media/detail routes.
- **CI/CD:** Add GitHub Actions for `npm run build`, `npm run test` and `npm run lint`.
- **E2E:** Add Playwright for high-risk navigation and composer flows.

## Prioritization

- **Immediate:** Route integration tests, lint configuration and CI.
- **Medium:** Bundle splitting and external API repository replacement.
- **Later:** TypeScript migration and richer E2E coverage.
