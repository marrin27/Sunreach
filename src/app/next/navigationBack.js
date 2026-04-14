export function canNavigateBack() {
  if (typeof window === "undefined") {
    return false;
  }

  return window.history.length > 1;
}

export function navigateBackOrPush(router, fallbackPath = "/home") {
  if (canNavigateBack()) {
    router.back();
    return "back";
  }

  if (fallbackPath) {
    router.push(fallbackPath);
    return fallbackPath;
  }

  return null;
}
