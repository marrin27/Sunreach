const STORAGE_PREFIX = "post-origin-scroll:";

function getStorage() {
  if (typeof window === "undefined") return null;

  try {
    return window.sessionStorage;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn("Post scroll position could not access session storage", error);
    return null;
  }
}

/**
 * Saves the active list's scroll position before navigating to post detail.
 */
export function capturePostOriginScroll(originPath) {
  const path = String(originPath ?? "").trim();
  const node =
    typeof document !== "undefined"
      ? document.querySelector("[data-post-navigation-scroll-container]")
      : null;
  const storage = getStorage();

  if (!path || !node || !storage) return false;

  try {
    storage.setItem(`${STORAGE_PREFIX}${path}`, String(node.scrollTop ?? 0));
    return true;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn("Post scroll position could not be saved", error);
    return false;
  }
}

/**
 * Restores and consumes a saved list scroll position when returning from detail.
 */
export function restorePostOriginScroll(originPath, node) {
  const path = String(originPath ?? "").trim();
  const storage = getStorage();
  if (!path || !node || !storage) return false;

  const key = `${STORAGE_PREFIX}${path}`;
  try {
    const savedPosition = storage.getItem(key);
    if (savedPosition === null) return false;

    const scrollTop = Number(savedPosition);
    storage.removeItem(key);
    if (!Number.isFinite(scrollTop)) return false;

    node.scrollTop = scrollTop;
    return true;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn("Post scroll position could not be restored", error);
    return false;
  }
}
