import { useCallback } from "react";
import { useClientLocation, useClientNavigate } from "@/application/routing/clientNavigation";
import { PostDetailPanel, OpinionDetailPanel } from "@/components/posts";
import BrowserRouteHost from "@/application/appShell/BrowserRouteHost";
import { buildProfileNavigationPath } from "@/application/navigation/bridges/profile/profileNavigation";
import { HOME_PATH } from "@/application/routing/paths";

/**
 * PostEntityBrowserPage component.
 *
 * Renders post details as a standalone route. Supports opinion and news posts.
 *
 * @param {Object} props - Component props.
 * @param {string} props.entityType - Entity type to render, such as "news" or "opinion".
 * @param {Object} props.entity - Post entity data.
 * @param {string|null} [props.fallbackBackPath=null] - Fallback path when closing the detail.
 * @param {string|null} [props.initialSelectedCommentId=null] - Comment id for deep-linking.
 * @param {string|null} [props.initialSelectedReplyId=null] - Reply id for deep-linking within a comment.
 * @returns {import("react").ReactElement} The post entity route page.
 */
export default function PostEntityBrowserPage({
  entityType,
  entity,
  fallbackBackPath = null,
  initialSelectedCommentId = null,
  initialSelectedReplyId = null,
}) {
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
        <OpinionDetailPanel
          opinion={entity}
          onBack={handleBack}
          onOpenProfile={handleOpenProfile}
          disableRouteShell={false}
          initialSelectedCommentId={initialSelectedCommentId}
          initialSelectedReplyId={initialSelectedReplyId}
        />
      ) : (
        <PostDetailPanel
          item={entity}
          onBack={handleBack}
          onOpenProfile={handleOpenProfile}
          onCreateComment={() => {}}
          onNewsUpdate={() => {}}
          onEditNews={() => {}}
          disableRouteShell={false}
          initialSelectedCommentId={initialSelectedCommentId}
          initialSelectedReplyId={initialSelectedReplyId}
        />
      )}
    </BrowserRouteHost>
  );
}
