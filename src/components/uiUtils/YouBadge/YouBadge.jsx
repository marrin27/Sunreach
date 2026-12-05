import { useOptionalI18n } from "@/i18n/I18nContext";
import { isCurrentUserHandle } from "@/features/user/repositories/currentUser";

/**
 * Marker "(YOU)" for content that belongs to the logged-in user.
 *
 * Plain bold uppercase text meant to be rendered inline right after a display
 * name. It renders nothing for anybody else, so callers can place it
 * unconditionally; it never replaces the display name or the handle.
 *
 * @param {Object} props
 * @param {string} [props.handle] Handle of the user the content belongs to.
 * @returns {import("react").ReactElement|null} Marker, or null when not the current user.
 */
export default function YouBadge({ handle }) {
  const { t } = useOptionalI18n();
  if (!isCurrentUserHandle(handle)) {
    return null;
  }

  return <strong>{` (${t("common.you", {}, "You").toUpperCase()})`}</strong>;
}
