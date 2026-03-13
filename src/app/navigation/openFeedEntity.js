import { buildFeedEntityPath, buildFeedMediaViewerPath } from "../router/routeHelpers";

export default function openFeedEntity({ navigate, location, type, id, origin, routeContext = null, mediaId = null, mediaType = "photo" }) {
  const basePath = buildFeedEntityPath(type, id, routeContext);
  if (!basePath) return;

  const targetPath = mediaId ? buildFeedMediaViewerPath(basePath, mediaId, mediaType) : basePath;

  navigate(targetPath, {
    state: {
      origin: origin ?? null,
      returnTo: `${location.pathname}${location.search ?? ""}`,
    },
  });
}
