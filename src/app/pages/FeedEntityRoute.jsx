/**
 * @file Ruta de aplicación para FeedEntity.
 */
import { useCallback, useEffect, useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { FeedDetailPanel, OpinionDetailPanel } from "../../components/feeds";
import { buildProfilePath } from "../routes/viewRouteHelpers";
import DynamicScopedPageRoute from "../state/createDynamicScopedPageRoute";
import NotFoundPage from "../../interfaces/NotFound";
import { resolveFeedEntity } from "../../shared/repositories/feedEntityRepository";
import {
  buildLegacyBridgePath,
  readNavigationContext,
  shouldBypassLegacyBridge,
} from "../../shared/navigation/nextNavigationContract";

export default function FeedEntityRoute({ entityType }) {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const entityId = params.newsId ?? params.opinionId ?? params.newsId;
  const bypassLegacyBridge = useMemo(() => shouldBypassLegacyBridge(location.search), [location.search]);
  const pageKey = `feed:${entityType}:${entityId}`;
  const navigationContext = useMemo(
    () => readNavigationContext({ search: location.search ?? "", state: location.state ?? null }),
    [location.search, location.state]
  );
  const routeEntity = useMemo(() => {
    if (location.state?.feedEntity && typeof location.state.feedEntity === "object") {
      return location.state.feedEntity;
    }

    return null;
  }, [location.state]);

  const entity = useMemo(() => routeEntity ?? resolveFeedEntity(entityType, entityId), [
    entityId,
    entityType,
    routeEntity,
  ]);

  useEffect(() => {
    if (bypassLegacyBridge) return;
    if (typeof window === "undefined") return;

    const currentPath = `${location.pathname}${location.search ?? ""}`;
    window.location.assign(buildLegacyBridgePath(currentPath));
  }, [bypassLegacyBridge, location.pathname, location.search]);

  if (!bypassLegacyBridge) {
    return null;
  }

  const handleBack = useCallback(() => {
    const rememberedPath = navigationContext.nonMediaReturnTo ?? navigationContext.returnTo ?? null;

    if (rememberedPath) {
      navigate(rememberedPath);
      return;
    }

    navigate(-1);
  }, [navigate, navigationContext.nonMediaReturnTo, navigationContext.returnTo]);

  const handleOpenProfile = useCallback(
    (profile) => {
      if (!profile?.handle) return;
      navigate(buildProfilePath(String(profile.handle).replace(/^@+/, "")));
    },
    [navigate]
  );

  if (!entity || !entityId) {
    return <NotFoundPage />;
  }

  return (
    <DynamicScopedPageRoute
      pageKey={pageKey}
      scope={{ routeKey: pageKey }}
      render={() =>
        entityType === "opinion" ? (
          <OpinionDetailPanel
            opinion={entity}
            onBack={handleBack}
            onOpenProfile={handleOpenProfile}
          />
        ) : (
          <FeedDetailPanel
            item={entity}
            onBack={handleBack}
            onOpenProfile={handleOpenProfile}
            onCreateComment={() => {}}
            onNewsUpdate={() => {}}
            onEditNews={() => {}}
          />
        )
      }
    />
  );
}
