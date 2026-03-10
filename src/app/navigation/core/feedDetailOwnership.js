const SECTION_BY_ORIGIN_VIEW_KEY = {
  home: "Inicio",
  foros: "Foros",
  lists: "Listas",
  history: "Historial",
  notifications: "Notificaciones",
  following: "Siguiendo",
  explore: "Explorar",
  "explore-search": "Explorar",
};

const ROUTE_KEY_BY_SECTION = {
  Inicio: "home",
  Foros: "foros",
  Listas: "lists",
  Historial: "history",
  Notificaciones: "notifications",
  Siguiendo: "following",
  Explorar: "explore",
  Perfil: "profile",
};

const SUPPORTED_SECTIONS = new Set(Object.keys(ROUTE_KEY_BY_SECTION));

function normalizeOriginViewKey(detailOrigin = null) {
  if (!detailOrigin || typeof detailOrigin !== "object") {
    return null;
  }

  const originViewKey = detailOrigin.originViewKey;
  if (typeof originViewKey !== "string") {
    return null;
  }

  const normalizedOriginViewKey = originViewKey.trim();
  return normalizedOriginViewKey || null;
}

function resolveOwnerFromOriginViewKey(originViewKey) {
  if (!originViewKey) {
    return null;
  }

  if (SECTION_BY_ORIGIN_VIEW_KEY[originViewKey]) {
    return {
      ownerSection: SECTION_BY_ORIGIN_VIEW_KEY[originViewKey],
      ownerViewKey: originViewKey,
      ownerRouteKey: originViewKey,
    };
  }

  if (originViewKey.startsWith("trend-")) {
    return {
      ownerSection: "Explorar",
      ownerViewKey: originViewKey,
      ownerRouteKey: originViewKey,
    };
  }

  if (originViewKey.startsWith("profile:")) {
    const profileHandle = originViewKey.replace("profile:", "").trim();
    if (!profileHandle) {
      return null;
    }

    return {
      ownerSection: "Perfil",
      ownerViewKey: originViewKey,
      ownerRouteKey: originViewKey,
    };
  }

  return null;
}

function resolveOwnerFromContext({ activeSection, activeTrendId, activeProfileHandle }) {
  if (!SUPPORTED_SECTIONS.has(activeSection)) {
    return null;
  }

  if (activeSection === "Explorar" && typeof activeTrendId === "string" && activeTrendId.trim()) {
    const trendId = activeTrendId.trim();
    return {
      ownerSection: "Explorar",
      ownerViewKey: `trend-${trendId}`,
      ownerRouteKey: `trend-${trendId}`,
    };
  }

  if (activeSection === "Perfil" && typeof activeProfileHandle === "string" && activeProfileHandle.trim()) {
    const normalizedHandle = activeProfileHandle.trim();
    return {
      ownerSection: "Perfil",
      ownerViewKey: `profile:${normalizedHandle}`,
      ownerRouteKey: `profile:${normalizedHandle}`,
    };
  }

  return {
    ownerSection: activeSection,
    ownerViewKey: ROUTE_KEY_BY_SECTION[activeSection],
    ownerRouteKey: ROUTE_KEY_BY_SECTION[activeSection],
  };
}

function isFeedDetailRoute(routeInfo) {
  const routePath = routeInfo?.path;
  if (typeof routePath !== "string") {
    return false;
  }

  return routePath.startsWith("/post/") || routePath.startsWith("/opinion/") || routePath.startsWith("/news/");
}

export function resolveFeedDetailOwnership({
  routeInfo,
  detailOrigin = null,
  activeSection,
  activeTrendId,
  activeProfileHandle,
}) {
  if (!isFeedDetailRoute(routeInfo)) {
    return {
      ownerSection: routeInfo?.sectionId ?? null,
      ownerViewKey: routeInfo?.routeKey ?? null,
      ownerRouteKey: routeInfo?.routeKey ?? null,
      status: "unresolved",
    };
  }

  const detailOriginPayload = routeInfo?.detailOrigin ?? detailOrigin;
  const ownerFromOrigin = resolveOwnerFromOriginViewKey(
    normalizeOriginViewKey(detailOriginPayload)
  );

  if (ownerFromOrigin) {
    return {
      ...ownerFromOrigin,
      status: "resolved",
    };
  }

  const ownerFromContext = resolveOwnerFromContext({
    activeSection,
    activeTrendId,
    activeProfileHandle,
  });

  if (ownerFromContext) {
    return {
      ...ownerFromContext,
      status: "resolved",
    };
  }

  return {
    ownerSection: "Inicio",
    ownerViewKey: "home",
    ownerRouteKey: "home",
    status: "unresolved",
  };
}

