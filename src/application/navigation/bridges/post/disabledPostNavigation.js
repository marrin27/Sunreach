/**
 * Disabled post navigation fallback.
 *
 * Kept in its own tiny module so the app shell can import it statically
 * without pulling the full post navigation contract into the main bundle; the
 * contract itself is loaded on demand.
 */
import { HOME_PATH } from "@/application/routing/paths";

/**
 * Creates a no-op post navigation contract for missing navigation dependencies.
 *
 * @returns {Object} Disabled navigation handlers.
 */
export function createDisabledPostNavigationResult() {
  const closePostSelection = ({ fallbackPath = HOME_PATH } = {}) => fallbackPath;

  return {
    openPostDetail: () => null,
    openPostMedia: () => null,
    closePostSelection,
    closePostDetail: closePostSelection,
    closePostMedia: closePostSelection,
  };
}
