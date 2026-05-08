const FONT_SIZE_DEBUG_PREFIX = "[font-size-debug]";

function shouldLogFontSizeDebug() {
  return typeof window !== "undefined";
}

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
 * Logs font size debug information to the console.
 *
 * @param {string} step - Debug step identifier.
 * @param {Object} [payload={}] - Additional debug payload.
 */
export function logFontSizeDebug(step, payload = {}) {
  if (!shouldLogFontSizeDebug()) return;
  console.log(`${FONT_SIZE_DEBUG_PREFIX} ${step}`, payload);
}
