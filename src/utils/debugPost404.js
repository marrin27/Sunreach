/**
 * Temporary diagnostics for post-detail 404 investigation.
 * Enable in the browser console with `window.__DEBUG_POST404__ = true`.
 */
export function isPost404DebugEnabled() {
  return typeof window !== "undefined" && window.__DEBUG_POST404__ === true;
}

export function dbg(label, data) {
  if (!isPost404DebugEnabled()) return;
  // eslint-disable-next-line no-console
  console.debug(`[dbg:post404] ${label}`, data);
}
