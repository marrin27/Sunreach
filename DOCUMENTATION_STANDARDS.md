# Documentation Standards Guide

## 📖 JSDoc Format Standards

All functions, hooks, and exports must follow this strict JSDoc format in English.

### Basic Function Documentation

```javascript
/**
 * Brief one-line description of what this function does.
 * 
 * Detailed explanation (1-3 sentences max) explaining:
 * - What problem it solves
 * - When/where to use it
 * - Any important side effects
 * 
 * @param {type} paramName - Clear description of what this parameter does
 * @param {type} anotherParam - Another parameter description
 * @returns {type} What this function returns and its structure
 * 
 * @example
 * // Usage example showing typical case
 * const result = myFunction(param1, param2);
 */
export function myFunction(paramName, anotherParam) { }
```

### Context/Provider Documentation

```javascript
/**
 * {ContextName}Context provides access to {what it manages}.
 * 
 * Manages/provides:
 * - item1: {description}
 * - item2: {description}
 * - action1(): {what it does}
 * 
 * Wrap your component tree with the provider:
 * <{ContextName}Provider value={value}>{children}</{ContextName}Provider>
 * 
 * @example
 * const { value } = use{ContextName}();
 * // Use the value here
 */
const {ContextName}Context = createContext(null);

/**
 * Provides {ContextName} context to child components.
 * 
 * @param {Object} props - Provider props
 * @param {*} props.value - Context value containing state and handlers
 * @param {React.ReactNode} props.children - Child components
 * @returns {JSX.Element} Provider wrapper
 */
export function {ContextName}Provider({ value, children }) { }

/**
 * Hook to access {ContextName} context.
 * 
 * Must be used within a {ContextName}Provider.
 * 
 * @returns {*} Context value
 * @throws {Error} If used outside provider
 * 
 * @example
 * const { propertyName } = use{ContextName}();
 */
export function use{ContextName}() { }
```

### Custom Hook Documentation

```javascript
/**
 * Manages {what this hook manages}.
 * 
 * Provides/Returns:
 * - state1: {type} - Description
 * - state2: {type} - Description
 * - action(): Description of what it does
 * - effect: Description of side effects
 * 
 * Important: {Any important notes about usage}
 * 
 * @param {Object} config - Configuration object
 * @param {type} config.param1 - What this parameter does
 * @param {type} [config.param2] - Optional parameter
 * @returns {Object} Hook return object with properties:
 *   - state1: {type} - State description
 *   - action(): Action description
 * 
 * @example
 * const { state1, action } = useMyHook({ param1: value });
 * action();
 */
export function useMyHook({ param1, param2 = defaultValue } = {}) { }
```

### Repository/Feature Module Documentation

```javascript
/**
 * Repository for {domain} data operations.
 * 
 * Handles:
 * - Fetching {entities}
 * - Transforming data
 * - Caching results
 * - Providing selectors
 * 
 * All data operations should go through this module.
 */

/**
 * Retrieves all {entities} from the data source.
 * 
 * Includes hydration to ensure profile references are resolved.
 * 
 * @returns {Array<Object>} Array of {entity} objects with structure:
 *   - id: string - Entity ID
 *   - displayName: string - Display name
 *   - handle: string - User handle
 * 
 * @example
 * const entities = getAll{Entities}();
 */
export function getAll{Entities}() { }

/**
 * Finds an entity by ID.
 * 
 * @param {string} id - Entity ID to search for
 * @returns {Object|null} Entity object or null if not found
 */
export function get{Entity}ById(id) { }
```

### Constants and Types Documentation

```javascript
/**
 * Tab identifiers for the History interface.
 * @type {Object<string, string>}
 * 
 * - NEWS: Recently viewed news items
 * - DIRECT: Direct messages
 * - PEOPLE: Recently viewed profiles
 */
export const HISTORY_TAB_IDS = {
  NEWS: "news",
  DIRECT: "direct",
  PEOPLE: "people",
};

/**
 * Configuration constants for History limits.
 * @type {Object<string, number>}
 */
export const HISTORY_LIMITS = {
  maxNews: 50,
  maxPeople: 30,
};
```

## 📋 What to Document

### Always Document:
1. **Every exported function** - Brief description + params + returns
2. **Every context** - Purpose, what it provides, required provider
3. **Every custom hook** - What it manages, return values, usage pattern
4. **Every repository function** - Data source, transformation, return shape
5. **Public constants** - What they represent and valid values
6. **Complex logic blocks** - Why this logic exists (not what it does)

### Documentation Checklist:
- [ ] One-line summary at start of JSDoc
- [ ] Detailed explanation (1-3 sentences)
- [ ] All parameters documented with @param
- [ ] Return type and structure documented with @returns
- [ ] Usage example with @example
- [ ] Throws clause if applicable with @throws
- [ ] Notes about side effects or important requirements

## 🌍 Language Rules

**ALL documentation must be in ENGLISH**

- No Spanish in comments
- No mixed languages
- No inline English/Spanish mixing

Example of what NOT to do:
```javascript
// ❌ WRONG - Spanish comment
export function abrirPerfil() { }

// ❌ WRONG - Mixed language
/**
 * Abre el perfil del usuario.
 * Opens user profile detail panel.
 */
export function openProfile() { }
```

Correct way:
```javascript
// ✅ CORRECT - English only
/**
 * Opens user profile detail panel.
 */
export function openProfile() { }
```

## 📏 Formatting Rules

1. **One blank line** between JSDoc and function
2. **Params in order** they appear in function signature
3. **Keep descriptions brief** - under 120 characters if possible
4. **Use examples** for non-obvious functions
5. **List return object properties** for complex returns
6. **Indent properly** - 2 spaces, no tabs

## 🔍 Type Annotations

Use standard JSDoc types:

```javascript
@param {string} name - Simple type
@param {number} count - Numeric value
@param {boolean} isActive - Boolean flag
@param {Array<string>} tags - Array of strings
@param {Object} config - Object with properties
@param {React.ReactNode} children - React node
@param {Function} callback - Callback function
@param {*} value - Any type
@param {string|number} id - Union type
@param {Object<string, number>} map - Map of key to value
@param {[string, number]} tuple - Tuple type
```

## ✨ Examples

### Good Documentation (Contexts)

```javascript
/**
 * AppShellContext provides access to global application shell utilities.
 * 
 * Contains navigation and action handlers available across all views:
 * - Navigation to different sections (home, forums, explore, etc.)
 * - User logout
 * - News composition request
 * - Profile navigation
 * - Global search
 * 
 * Must be provided by AppProviders component at application root.
 * 
 * @example
 * const { onNavigateSection, onLogout } = useAppShell();
 * onNavigateSection('home');
 */
```

### Good Documentation (Hooks)

```javascript
/**
 * Manages scroll position restoration for a container element.
 * 
 * Automatically tracks scroll position during user scrolling and restores
 * it when returning to the view. Pauses tracking when detail panels are open.
 * 
 * Position is stored in refs for external access and persistence.
 * 
 * @param {Object} config
 * @param {React.MutableRefObject<HTMLElement>} config.scrollContainerRef - Element to track
 * @param {number} [config.initialScrollTop=0] - Initial scroll position
 * @param {boolean} [config.isDetailOpen=false] - Pause tracking if true
 * @param {string} [config.restoreKey] - Debug logging identifier
 * @returns {Object} Contains:
 *   - latestScrollTopRef: Current scroll position
 *   - rememberState: Save scroll snapshot
 *   - didRememberRef: Track if saved
 * 
 * @example
 * const { latestScrollTopRef } = useScrollRestore({
 *   scrollContainerRef: myContainerRef,
 *   isDetailOpen: selectedId !== null,
 * });
 */
```

### Good Documentation (Functions)

```javascript
/**
 * Combines multiple CSS class names, filtering out falsy values.
 * 
 * Useful for conditionally adding classes without cluttering template.
 * 
 * @param {...any} classes - Class names or boolean conditions
 * @returns {string} Space-separated class names
 * 
 * @example
 * combineClassNames('text-lg', isActive && 'active', disabled ? '' : 'cursor-pointer')
 * // Returns: "text-lg active cursor-pointer"
 */
export function combineClassNames(...classes) {
  return classes.filter(Boolean).join(" ");
}
```

## 🔄 Iterative Documentation

When adding features:
1. Write the function/hook
2. Immediately add JSDoc (don't postpone)
3. Review documentation for clarity
4. Test that examples work
5. Commit with documentation

## 📞 Common Issues & Fixes

| Issue | Problem | Fix |
|-------|---------|-----|
| Too vague | "Manages state" | "Manages detail panel visibility and conversation mode" |
| Outdated | Docs don't match code | Keep docs in sync when refactoring |
| Incomplete | Missing params | Document all @param and @returns |
| Wrong language | Spanish comments | Replace with English |
| No examples | Hard to use | Add @example with typical usage |
| Too long | Paragraph-long descriptions | Keep to 1-2 sentences max |

---

## 📚 References

- [JSDoc Documentation](https://jsdoc.app/)
- [Google JSDoc Style Guide](https://google.github.io/styleguide/tsguide.html)
- [JSDoc Types](https://jsdoc.app/tags-type.html)

## 🎯 Next Steps

When documenting new files, use this template:

```javascript
/**
 * [BRIEF ONE-LINE DESCRIPTION OF PURPOSE]
 * 
 * [Detailed explanation of what this module/function does]
 * 
 * [List key responsibilities or behaviors if complex]
 * 
 * @param {type} paramName - Description
 * @returns {type} Description of return
 * 
 * @example
 * // Typical usage
 * const result = myFunction(param);
 */
```

Happy documenting! 📝
