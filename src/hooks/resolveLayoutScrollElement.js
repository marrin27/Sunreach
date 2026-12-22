/**
 * Resolves the element that actually scrolls for a layout container.
 *
 * Below the mobile breakpoint the layout container stops being a scroller
 * (`overflow: visible`) and the document scrolls instead, so reading or writing
 * the container's `scrollTop` would always give 0. Above it, the container is
 * returned untouched. Values that are not DOM elements are returned as-is.
 *
 * @param {HTMLElement|null|undefined} node Layout scroll container.
 * @returns {HTMLElement|null} The container itself, or the document scroller.
 */
export default function resolveLayoutScrollElement(node) {
  if (!node) return null;
  if (typeof window === "undefined" || typeof document === "undefined") return node;
  if (typeof Element === "undefined" || !(node instanceof Element)) return node;

  const { overflowY } = window.getComputedStyle(node);
  if (overflowY === "visible") {
    return document.scrollingElement ?? document.documentElement;
  }

  return node;
}
