# Improvements and Roadmap for App Noticias

This document compiles improvement suggestions for the "app_noticias" application, based on a general review of the code, configuration, architecture, and best practices. Improvements are categorized and prioritized to facilitate implementation. Not all are critical, but they can elevate the project's quality, maintainability, and scalability.

The project follows a solid modular structure and strict consistency rules (see `AGENTS.md`), so suggestions respect these principles.

## Current Status
- **Development Server**: Works correctly (Next.js 16 ready on localhost:3000).
- **Tests**: Robust suite with 58 suites and 255 tests passed, no failures.
- **Dependencies**: Updated (Next.js 16, React 19).
- **Architecture**: Modular, with clear separation between interfaces, components, and logic.

## 1. Code Quality and Development Tools
- **Add ESLint and Prettier**: Currently no ESLint configured (only custom lint scripts). Install and configure ESLint with standard React/Next.js rules (e.g., `eslint-config-next`) and Prettier for automatic formatting. This would improve code consistency, detect common errors, and facilitate collaborations. Add scripts like `"lint:fix": "eslint . --fix"` and `"format": "prettier --write ."` in `package.json`.
- **Gradual Migration to TypeScript**: The project uses plain JavaScript, which is fine, but TypeScript would add type safety, better autocomplete, and fewer runtime bugs. Start with key files like reusable components or hooks. Update `jsconfig.json` to `tsconfig.json` and add dependencies like `@types/react`.
- **Improve Jest Configuration**: Tests seem well-configured, but add more coverage (currently some tests, but check if they cover at least 80% of lines/functions). Integrate tools like `jest-coverage-badges` for CI coverage visualization.

## 2. Performance and Optimization
- **Lazy Loading and Code Splitting**: Use `React.lazy()` and `Suspense` to load heavy components (e.g., large modals or feeds) only when needed. Next.js already supports this, but review dynamic routes like `/news/[newsId]` to optimize bundles.
- **Memoization**: In components rendering large lists (feeds, notifications), use `React.memo`, `useMemo`, and `useCallback` to avoid unnecessary re-renders. Especially in `FeedItemCard` or infinite scroll components.
- **Image and Asset Optimization**: If there are images in `public/` or mock data, use Next.js `<Image>` component for lazy loading and modern formats (WebP). Compress static assets.
- **Bundle Analysis**: Add `webpack-bundle-analyzer` to identify large packages and optimize dependencies.

## 3. Security and Dependencies
- **Dependency Audit**: Run `npm audit` regularly and update vulnerabilities. Dependencies like `next` and `react` are updated, but check for CVEs in devDependencies (e.g., Jest). Use tools like `npm-check-updates` to keep versions up to date.
- **Security Configuration in Next.js**: Add security headers in `next.config.js` (e.g., CSP, HSTS) and review if sensitive data is exposed in mock data (even if simulated).
- **Input Validation**: In forms (e.g., login, composer modals), add robust validation to prevent XSS or injections, using libraries like `zod` or `yup`.

## 4. User Experience (UX) and Accessibility
- **Improve Accessibility**: According to `docs/ACCESSIBILITY.md`, add more ARIA attributes, keyboard navigation support, and testing with tools like Lighthouse or axe-core. Check color contrast and touch sizes on mobile.
- **Internationalization (i18n)**: The setup in `src/i18n/` is good, but complete missing translations and add RTL support (if applicable). Use `next-intl` for internationalized routing.
- **Responsive Design**: Review mobile layouts (e.g., `ThreeColumnLayout.module.css`) to ensure aside and main adapt well. Test with tools like BrowserStack.
- **Feedback and Loading States**: Add skeletons or spinners in feeds and modals to improve perceived speed.

## 5. Architecture and State
- **State Management**: Currently uses Context API, which is simple. If state grows (e.g., in complex feeds), consider Zustand or Redux Toolkit for better scalability, maintaining the "minimum common subtree location" rule from `AGENTS.md`.
- **Modular Structure**: Following `AGENTS.md` rules is great. Ensure new components follow the pattern `{Name}.page.jsx` + `{Name}.module.css` + logic in `logic/`. Avoid prop drilling by adding Context where necessary.
- **API and Data**: Since it uses simulated data, prepare for real backend with SWR or React Query for optimized caching and fetching.

## 6. Tests and CI/CD
- **Expand Tests**: There are Jest tests, but add more unit tests for hooks, utils, and components. Include integration tests for routes and E2E with Playwright.
- **CI/CD**: Add GitHub Actions for automatic builds, tests, and linting on PRs. Configure workflows for `npm run build`, `npm run test`, and `npm run lint`. This prevents regressions.
- **Monorepo if it grows**: If the project scales, consider Nx or Turborepo for build caching.

## 7. Documentation and Project
- **Improve README**: Add sections like "Architecture" (referencing `docs/ARCHITECTURE.md`), "Contributing" (using `CONTRIBUTING.md`), and usage examples. Include Mermaid diagrams for routes or components.
- **Internal Docs**: `docs/` has good files, but add more details in `MOCK_DATA.md` on how to extend simulated data. Create a changelog for versions.
- **License and Support**: `LICENSE` and `SUPPORT.md` are good, but ensure `CODE_OF_CONDUCT.md` and `SECURITY.md` are clear for contributors.
- **Additional Scripts**: Add scripts for generating coverage reports or checking outdated dependencies.

## Prioritization and Next Steps
- **Start (Low effort, high impact)**: Add ESLint/Prettier and CI/CD — immediate impact on quality and collaboration.
- **Medium (Moderate effort)**: Migrate to TS and improve tests/accessibility — strengthens code and UX.
- **Advanced (High effort)**: Performance optimizations, state, and security — for future scalability.

This roadmap is flexible; implement in iterations. If something new is added, update this document. For more details or implementation, see `AGENTS.md` or open issues in the repo.</content>
<parameter name="filePath">c:\Users\Mario Rincón Sanz\Documents\PROYECTO\app_noticias\IMPROVEMENTS.md