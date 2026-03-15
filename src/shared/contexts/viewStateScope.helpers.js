export function resolveViewStateScopeInitials(viewStateScope, initials = {}) {
  const resolved = { ...initials };

  if (viewStateScope && typeof viewStateScope === "object") {
    Object.keys(initials).forEach((key) => {
      if (Object.hasOwn(viewStateScope, key) && viewStateScope[key] !== undefined) {
        resolved[key] = viewStateScope[key];
      }
    });
  }

  return resolved;
}
