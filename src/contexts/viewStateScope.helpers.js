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
    Object.keys(initials).forEach((key) => {
      if (Object.hasOwn(viewStateScope, key) && viewStateScope[key] !== undefined) {
        resolved[key] = viewStateScope[key];
      }
    });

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
  const resolvedOverrides = Object.fromEntries(
    Object.entries(overrides).filter(([, value]) => value !== undefined)
  );
  const explicitInitialScrollTop = overrides.initialScrollTop;
  const fallbackInitialScrollTop = resolvedMemory.initialScrollTop ?? resolvedMemory.scrollTop ?? 0;

  return {
    routeKey,
    ...resolvedMemory,
    ...resolvedOverrides,
    initialScrollTop:
      explicitInitialScrollTop !== undefined
        ? explicitInitialScrollTop
        : fallbackInitialScrollTop,
    onRememberState,
  };
}
