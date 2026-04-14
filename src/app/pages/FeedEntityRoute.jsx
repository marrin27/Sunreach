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
import { logFeedScopeDebug } from "../../shared/utils/debug/feedScopeDebug";

export default function FeedEntityRoute({ entityType }) {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const entityId = params.newsId ?? params.opinionId ?? params.newsId;
  const pageKey = `feed:${entityType}:${entityId}`;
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
    logFeedScopeDebug("FeedEntityRoute:resolve", {
      entityType,
      entityId,
      hasRouteEntity: Boolean(routeEntity),
      resolvedFromRepository: !routeEntity,
      resolvedEntityId: entity?.id ?? null,
    });
  }, [entity?.id, entityId, entityType, routeEntity]);

  const handleBack = useCallback(() => {
    const rememberedPath =
      typeof location.state?.nonMediaReturnTo === "string"
        ? location.state.nonMediaReturnTo
        : typeof location.state?.returnTo === "string"
          ? location.state.returnTo
          : null;

    if (rememberedPath) {
      navigate(rememberedPath);
      return;
    }

    navigate(-1);
  }, [location.state, navigate]);

  const handleOpenProfile = useCallback(
    (profile) => {
      if (!profile?.handle) return;
      navigate(buildProfilePath(String(profile.handle).replace(/^@+/, "")));
    },
    [navigate]
  );

  if (!entity || !entityId) {
    logFeedScopeDebug("FeedEntityRoute:not-found", {
      entityType,
      entityId,
      hasRouteEntity: Boolean(routeEntity),
      locationPath: `${location.pathname}${location.search ?? ""}`,
    });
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
