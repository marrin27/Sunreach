export function canNavigateBack() {
  if (typeof window === "undefined") {
    return false;
  }

  return window.history.length > 1;
}

export function navigateBackOrPush(router, fallbackPath = "/home") {
  if (fallbackPath) {
    router.replace(fallbackPath);
    return fallbackPath;
  }

  if (canNavigateBack()) {
    router.back();
    return "back";
  }

  router.replace("/home");
  return "/home";
}