import { buildFeedEntityPath } from "../router/routeHelpers";

export default function openFeedEntity({ navigate, location, type, id, origin }) {
  const targetPath = buildFeedEntityPath(type, id);
  if (!targetPath) return;

  navigate(targetPath, {
    state: {
      backgroundLocation: location,
      origin: origin ?? null,
      returnTo: `${location.pathname}${location.search ?? ""}`,
    },
  });
}
