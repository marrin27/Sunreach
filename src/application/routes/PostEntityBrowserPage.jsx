import { useCallback } from "react";
import { useClientLocation, useClientNavigate } from "@/application/routing/clientNavigation";
import { PostDetailPanel, OpinionDetailPanel } from "@/components/feeds";
import BrowserRouteHost from "@/application/appShell/BrowserRouteHost";
import { buildProfileNavigationPath } from "@/application/navigation/bridges/profile/profileNavigation";
import { HOME_PATH } from "@/application/routing/paths";

/**
 * PostEntityBrowserPage component.
 *
 * Renders a standalone route host for feed entity detail pages.
 * Supports opinion detail and generic feed detail panels, plus profile navigation.
 *
 * @param {Object} props - Component props.
 * @param {string} props.entityType - Entity type to render, such as "news" or "opinion".
 * @param {Object} props.entity - Feed entity data.
 * @param {string|null} [props.fallbackBackPath=null] - Fallback path when closing the detail.
 * @returns {import("react").ReactElement} The feed entity route page.
 */
export default function PostEntityBrowserPage({ entityType, entity, fallbackBackPath = null }) {
  const navigate = useClientNavigate();
  const location = useClientLocation();
  const pathname = location.pathname ?? "";
  const search = location.search ?? "";

  const handleBack = useCallback(() => {
    navigate(fallbackBackPath ?? HOME_PATH, { replace: true });
  }, [fallbackBackPath, navigate]);

  const handleOpenProfile = useCallback(
    (profile) => {
      const currentPath = `${pathname}${search}`;
      const profilePath = buildProfileNavigationPath(profile, {
        currentPath,
        fallbackPath: fallbackBackPath ?? HOME_PATH,
      });
      if (!profilePath) return;
      navigate(profilePath);
    },
    [fallbackBackPath, navigate, pathname, search]
  );

  return (
    <BrowserRouteHost>
      {entityType === "opinion" ? (
        <OpinionDetailPanel opinion={entity} onBack={handleBack} onOpenProfile={handleOpenProfile} disableRouteShell={false} />
      ) : (
        <PostDetailPanel
          item={entity}
          onBack={handleBack}
          onOpenProfile={handleOpenProfile}
          onCreateComment={() => {}}
          onNewsUpdate={() => {}}
          onEditNews={() => {}}
          disableRouteShell={false}
        />
      )}
    </BrowserRouteHost>
  );
}
