import { isMockApiMode } from "@/api/httpClient";
import styles from "./MockDataIndicator.module.css";

// TODO(mock-data-purge): Remove this component when every app interface is
// backed by the live API; see the removal checklist in docs/MOCK_DATA.md.
const ALWAYS_MOCKED_PATHS = ["/settings"];

function isPathOrChild(pathname, routePath) {
  return pathname === routePath || pathname.startsWith(`${routePath}/`);
}

/**
 * Resolves the repository domain used by the current route, if one is known.
 *
 * @param {string} pathname Current URL pathname.
 * @returns {string|null} Mockable repository domain.
 */
export function resolveMockDomainForPath(pathname = "") {
  if (isPathOrChild(pathname, "/following")) return "following";
  if (isPathOrChild(pathname, "/history")) return "history";
  if (isPathOrChild(pathname, "/notifications")) return "notifications";
  if (isPathOrChild(pathname, "/lists")) return "lists";
  if (isPathOrChild(pathname, "/explore/search") || isPathOrChild(pathname, "/forums/search")) {
    return "search";
  }
  if (isPathOrChild(pathname, "/explore")) return "explore";
  return null;
}

/**
 * Displays a persistent indicator whenever the current interface uses local
 * mock data, either globally or through a per-domain override.
 *
 * @param {Object} props Component properties.
 * @param {string} props.pathname Current URL pathname.
 * @returns {import("react").ReactElement|null}
 */
export default function MockDataIndicator({ pathname = "" }) {
  const usesAlwaysMockedData = ALWAYS_MOCKED_PATHS.some((routePath) =>
    isPathOrChild(pathname, routePath)
  );
  const mockDomain = resolveMockDomainForPath(pathname);

  if (!usesAlwaysMockedData && !isMockApiMode() && !(mockDomain && isMockApiMode(mockDomain))) {
    return null;
  }

  return (
    <div
      className={styles.indicator}
      role="status"
      aria-label="This interface uses mock data"
      title="This interface uses mock data"
    >
      MOCK DATA
    </div>
  );
}
