# Plan: Remove all Spanish from code, translate to English

## Scope
Translate every Spanish string, comment, and identifier in the codebase to English.
**DO NOT touch** `src/i18n/locales/**` (translation source files).

## Inventory

| Category | Count | Location |
|----------|-------|----------|
| Fallback strings in `t()` / `translateStatic()` | ~60+ files | JS/JSX across interfaces, components, features |
| JSDoc / inline comments | ~15+ files | JS/JSX |
| CSS comments | ~9 files | `.module.css` |
| Hardcoded strings (mock, tests, templates) | ~15+ files | JS/JSX |
| Markdown doc | 1 file | `src/layout/ThreeColumnScreenPolicy.md` |
| Spanish variable/function names | Very few | None significant found |

## Implementation steps

1. **Translate fallback strings in `t()` and `translateStatic()` calls**
   - Replace every 3rd-argument Spanish fallback with English.
   - Example: `t("key", {}, "Contraseña")` → `t("key", {}, "Password")`

2. **Translate hardcoded strings**
   - test fixtures, template literals, and UI strings passed directly (not via `t()`).
   - Example: `"No hay noticias disponibles"` → `"No news available"`

3. **Translate comments**
   - JSDoc blocks (`/** ... */`), inline comments (`// ...`), and CSS comments (`/* ... */`).
   - Preserve code semantics; only change comment text.

4. **Translate Markdown**
   - `src/layout/ThreeColumnScreenPolicy.md` → full English translation.

5. **Rename Spanish identifiers (if any)**
   - Rename variables, functions, or files with Spanish names to English equivalents.
   - Update all references across the codebase.

6. **Validation**
   - Run `npm run lint` and `npm run test` (or equivalent) to catch broken references.
   - Grep for remaining Spanish characters in non-i18n files to verify completeness.

## Constraints
- Do NOT modify files under `src/i18n/locales/` (es, en, fr).
- Preserve interpolation placeholders (`{{name}}`, `{{count}}`, etc.).
- Keep technical terms (API, URL, DOM, etc.) unchanged.
