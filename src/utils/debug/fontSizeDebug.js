/**
 * Reads a snapshot of font size related DOM state.
 *
 * @returns {Object} Font size debug information.
 */
export function readFontSizeDomSnapshot() {
  if (typeof document === "undefined") {
    return {
      documentAvailable: false,
    };
  }

  const root = document.documentElement;
  const body = document.body;
  const rootStyles = window.getComputedStyle(root);

  return {
    documentAvailable: true,
    htmlDataFontSize: root.getAttribute("data-font-size") ?? null,
    cssFontScaleVar: rootStyles.getPropertyValue("--font-scale").trim() || null,
    htmlFontSizePx: rootStyles.fontSize,
    bodyFontSizePx: body ? window.getComputedStyle(body).fontSize : null,
  };
}

/**
 * Keeps the previous font-size debug hook as a no-op in production code paths.
 *
 * @param {string} step - Debug step identifier.
 * @param {Object} [payload={}] - Additional debug payload.
 */
export function logFontSizeDebug() {
  // noop: font-size diagnostics should not emit browser or test console output.
}
