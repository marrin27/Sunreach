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
