/**
 * View-state scope helpers shared by route wrappers and interface controllers.
 *
 * Route memory is intentionally opt-in: each view declares the fields it can
 * rehydrate, while route wrappers may pass explicit overrides for the current
 * path. This prevents one screen's remembered state from leaking into another.
 */

/**
 * Resolves initial view-state props from a persisted scope object.
 *
 * Only keys present in `initials` are hydrated, which prevents route-specific
 * state from leaking into unrelated views. `scrollTop` is accepted as a legacy
 * fallback for `initialScrollTop`.
 *
 * @param {object|null} viewStateScope Persisted view-state scope.
 * @param {object} [initials={}] Default initial values expected by the view.
 * @returns {object} Initial values after applying persisted scope data.
 */
export function resolveViewStateScopeInitials(viewStateScope, initials = {}) {
  const resolved = { ...initials };

  if (viewStateScope && typeof viewStateScope === "object") {
    // Views declare their accepted state through `initials`. This keeps a broad
    // remembered route payload from silently rehydrating state owned by another view.
    Object.keys(initials).forEach((key) => {
      if (Object.hasOwn(viewStateScope, key) && viewStateScope[key] !== undefined) {
        resolved[key] = viewStateScope[key];
      }
    });

    // Keep the legacy scroll key as a read-only fallback so old snapshots can be
    // consumed without reintroducing two writable scroll contracts.
    if (
      Object.hasOwn(initials, "initialScrollTop")
      && !Object.hasOwn(viewStateScope, "initialScrollTop")
      && Object.hasOwn(viewStateScope, "scrollTop")
      && viewStateScope.scrollTop !== undefined
    ) {
      resolved.initialScrollTop = viewStateScope.scrollTop;
    }
  }

  return resolved;
}

/**
 * Builds the value provided through `ViewStateScopeContext`.
 *
 * Explicit overrides win over stored memory, while `initialScrollTop` keeps a
 * stable fallback chain for restored scroll positions.
 *
 * @param {object} [params]
 * @param {string} params.routeKey Logical route identity.
 * @param {object} params.memory Stored memory for the route.
 * @param {Function} params.onRememberState State persistence callback.
 * @returns {object} View-state scope value.
 */
export function buildViewStateScopeValue({
  routeKey,
  memory,
  onRememberState,
  ...overrides
} = {}) {
  const resolvedMemory = memory && typeof memory === "object" ? memory : {};
  // Undefined means "no override" for route props. Filtering preserves remembered
  // state when parent route wrappers omit values during intermediate renders.
  const resolvedOverrides = Object.fromEntries(
    Object.entries(overrides).filter(([, value]) => value !== undefined)
  );

  // Scroll restoration has a stricter precedence than the generic spread below:
  // route override > normalized memory > legacy memory > stable zero fallback.
  const explicitInitialScrollTop = overrides.initialScrollTop;
  const fallbackInitialScrollTop = resolvedMemory.initialScrollTop ?? resolvedMemory.scrollTop ?? 0;

  return {
    routeKey,
    // Memory seeds the scope, then route-specific overrides intentionally win.
    ...resolvedMemory,
    ...resolvedOverrides,
    initialScrollTop:
      explicitInitialScrollTop !== undefined
        ? explicitInitialScrollTop
        : fallbackInitialScrollTop,
    onRememberState,
  };
}
