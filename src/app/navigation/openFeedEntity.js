import { buildFeedEntityPath, buildFeedMediaViewerPath } from "../router/routeHelpers";

function isMediaRoute(pathname = "", search = "") {
  return pathname.includes("/video/") || pathname.includes("/photo/") || search.includes("media=");
}

export default function openFeedEntity({ navigate, location, type, id, origin, routeContext = null, mediaId = null, mediaType = "photo", entitySnapshot = null }) {
  const basePath = buildFeedEntityPath(type, id, routeContext);
  if (!basePath) return;

  const targetPath = mediaId ? buildFeedMediaViewerPath(basePath, mediaId, mediaType) : basePath;

  const currentPath = `${location.pathname}${location.search ?? ""}`;
  const nonMediaReturnTo = isMediaRoute(location.pathname, location.search ?? "")
    ? location.state?.nonMediaReturnTo ?? location.state?.returnTo ?? null
    : currentPath;

  navigate(targetPath, {
    state: {
      origin: origin ?? null,
      returnTo: currentPath,
      nonMediaReturnTo,
      entitySnapshot: entitySnapshot ?? null,
    },
  });
}
