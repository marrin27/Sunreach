"use client";

import { useMemo, useState } from "react";
import HomePage from "../../src/interfaces/Home";
import ExplorePage from "../../src/interfaces/Explore";
import TrendDetailPage from "../../src/interfaces/Explore/TrendDetail";
import SearchResultsView from "../../src/interfaces/Explore/SearchResults";
import SiguiendoPage from "../../src/interfaces/Following";
import NotificacionesPage from "../../src/interfaces/Notifications";
import HistorialPage from "../../src/interfaces/History";
import ListasPage from "../../src/interfaces/Lists";
import SettingsPage from "../../src/interfaces/Settings";
import ForosPage from "../../src/interfaces/Forums";
import ProfilePage from "../../src/interfaces/Profile";
import LoginPage from "../../src/interfaces/Login";
import NotFoundPage from "../../src/interfaces/NotFound";
import { FeedDetailPanel, OpinionDetailPanel } from "../../src/components/feeds";
import { useUiStore } from "../../src/shared/contexts/UiStoreContext";
import { useLocation, useNavigate } from "../../src/shared/navigation/routerHooks";
import { buildProfilePath, buildForumsSearchPath, buildSearchResultsPath } from "../../src/shared/navigation/routes/viewRouteHelpers";
import { resolveFeedEntity } from "../../src/shared/repositories/feedEntityRepository";
import { getForoByRouteId } from "../../src/shared/repositories/forum";
import { parseRouteTextToken } from "../../src/shared/navigation/routeText";
import { ExploreSearchProvider } from "../../src/shared/contexts/ExploreSearchContext";
import PageViewStateScope from "../../src/shared/navigation/state/PageViewStateScope";
import usePageMemory from "../../src/shared/navigation/state/usePageMemory";
import AppShellLayout from "../../src/shared/navigation/layout/AppShellLayout";

function normalizeSearchRouteValue(searchParams = "") {
  const params = new URLSearchParams(searchParams);
  const queryParamValue = params.get("q");
  if (queryParamValue && queryParamValue.trim()) return parseRouteTextToken(queryParamValue);
  return "";
}

function FeedEntityRoute({ entityType, id }) {
  const navigate = useNavigate();
  const location = useLocation();
  const routeEntity = location.state?.feedEntity ?? null;
  const entity = routeEntity ?? resolveFeedEntity(entityType, id);
  if (!entity || !id) return <NotFoundPage />;

  const handleBack = () => {
    const rememberedPath = typeof location.state?.nonMediaReturnTo === "string"
      ? location.state.nonMediaReturnTo
      : typeof location.state?.returnTo === "string"
        ? location.state.returnTo
        : null;
    if (rememberedPath) {
      navigate(rememberedPath);
      return;
    }
    navigate(-1);
  };

  const handleOpenProfile = (profile) => {
    if (!profile?.handle) return;
    navigate(buildProfilePath(String(profile.handle).replace(/^@+/, "")));
  };

  return (
    <PageViewStateScope pageKey={`feed:${entityType}:${id}`} providerKey={`feed:${entityType}:${id}`} scope={{ routeKey: `feed:${entityType}:${id}` }}>
      {entityType === "opinion" ? (
        <OpinionDetailPanel opinion={entity} onBack={handleBack} onOpenProfile={handleOpenProfile} />
      ) : (
        <FeedDetailPanel item={entity} onBack={handleBack} onOpenProfile={handleOpenProfile} onCreateComment={() => {}} onNewsUpdate={() => {}} onEditNews={() => {}} />
      )}
    </PageViewStateScope>
  );
}

function RoutedContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setIsAuthenticated } = useUiStore();
  const path = location.pathname;

  const homeTabMatch = path.match(/^\/home\/tabs\/([^/]+)$/);
  const exploreTabMatch = path.match(/^\/explore\/tabs\/([^/]+)$/);
  const trendMatch = path.match(/^\/explore\/trend\/([^/]+)$/);
  const notificationsTabMatch = path.match(/^\/notifications\/tabs\/([^/]+)$/);
  const historyTabMatch = path.match(/^\/history\/tabs\/([^/]+)$/);
  const listDetailMatch = path.match(/^\/lists\/([^/]+)$/);
  const settingsMatch = path.match(/^\/settings(?:\/([^/]+))?$/);
  const forumsTabMatch = path.match(/^\/forums\/tabs\/([^/]+)$/);
  const forumDetailTabMatch = path.match(/^\/forums\/([^/]+)\/tabs\/([^/]+)$/);
  const forumDetailMatch = path.match(/^\/forums\/([^/]+)$/);
  const scopedEntityMatch = path.match(/^\/([^/]+)\/(news|opinion)\/([^/]+)(?:\/(video|photo)\/([^/]+))?$/);
  const entityMatch = path.match(/^\/(news|opinion)\/([^/]+)(?:\/(video|photo)\/([^/]+))?$/);
  const profileTabMatch = path.match(/^\/(@[^/]+)\/tabs\/([^/]+)$/);
  const profileMatch = path.match(/^\/(@[^/]+)$/);

  if (path === "/login") {
    return <LoginPage onLogin={() => { setIsAuthenticated(true); navigate(location.state?.from?.pathname ?? "/home", { replace: true }); }} />;
  }

  if (path === "/" || path === "") {
    navigate("/home", { replace: true });
    return null;
  }

  if (path === "/home" || homeTabMatch) {
    const { memory } = usePageMemory("home", {});
    const resolvedFeedTab = homeTabMatch?.[1] ?? memory.activeFeedTab ?? "following";
    return <PageViewStateScope pageKey="home" providerKey={path} scope={{ routeKey: `home:${resolvedFeedTab}`, initialActiveFeedTab: resolvedFeedTab, initialSelectedNewsId: null, initialSelectedOpinionId: null }}><HomePage /></PageViewStateScope>;
  }

  if (path === "/explore" || exploreTabMatch) {
    const { memory } = usePageMemory("explore", {});
    const restored = location.state?.restoreSnapshot ?? null;
    const resolvedMemory = restored ? { ...memory, ...restored } : memory;
    const resolvedTab = exploreTabMatch?.[1] ?? resolvedMemory.activeTab;
    return <PageViewStateScope pageKey="explore" providerKey={path} scope={{ routeKey: `explore:${resolvedTab ?? "para-ti"}`, initialActiveTab: resolvedTab }}><ExplorePage onOpenTrend={(trendId, stateSnapshot) => navigate(`/explore/trend/${trendId}`, { state: { exploreSnapshot: stateSnapshot ?? null } })} /></PageViewStateScope>;
  }

  if (trendMatch) {
    const trendId = trendMatch[1];
    return <PageViewStateScope pageKey={`trend:${trendId}`} providerKey={`trend:${trendId}`} scope={{ routeKey: `trend:${trendId}` }}><TrendDetailPage trendId={trendId} onCloseTrend={() => navigate("/explore", { state: { exploreSnapshot: location.state?.exploreSnapshot ?? null } })} /></PageViewStateScope>;
  }

  if (path === "/explore/search" || path === "/forums/search") {
    const scope = path.startsWith("/forums") ? "forums" : "explore";
    const decodedSearchId = normalizeSearchRouteValue(location.search ?? "");
    const normalizedSearchId = decodedSearchId || "resultados";
    const isForumsScope = scope === "forums";
    const buildSearchPath = isForumsScope ? buildForumsSearchPath : buildSearchResultsPath;
    const pageKey = `${scope}:search:${normalizedSearchId}`;
    const { memory } = usePageMemory(pageKey, {});
    const [searchValue, setSearchValue] = useState(memory.initialSearchQuery ?? decodedSearchId);
    const [submittedQuery, setSubmittedQuery] = useState(memory.initialSearchQuery ?? decodedSearchId);
    const routeKey = `${pageKey}:${location.search ?? ""}`;

    const onSubmitSearch = () => {
      const normalizedQuery = String(searchValue ?? "").trim();
      if (!normalizedQuery) {
        navigate(isForumsScope ? "/forums" : "/explore");
        return;
      }
      setSubmittedQuery(normalizedQuery);
      const existingParams = new URLSearchParams(location.search ?? "");
      existingParams.delete("q");
      navigate(buildSearchPath(normalizedQuery, { queryParams: Object.fromEntries(existingParams.entries()) }));
    };

    return <PageViewStateScope pageKey={pageKey} providerKey={routeKey} scope={{ routeKey, initialSearchQuery: submittedQuery }}><ExploreSearchProvider value={{ searchValue, submittedQuery, onSearchValueChange: setSearchValue, onSubmitSearch, onBack: () => navigate(isForumsScope ? "/forums" : "/explore", { state: { restoreSnapshot: location.state?.exploreSnapshot ?? null } }) }}><SearchResultsView /></ExploreSearchProvider></PageViewStateScope>;
  }

  if (path === "/following") return <PageViewStateScope pageKey="following" providerKey="following" scope={{ routeKey: "following" }}><SiguiendoPage /></PageViewStateScope>;
  if (path === "/notifications" || notificationsTabMatch) return <PageViewStateScope pageKey="notifications" providerKey={path} scope={{ routeKey: "notifications", initialActiveTab: notificationsTabMatch?.[1] }}><NotificacionesPage /></PageViewStateScope>;
  if (path === "/history" || historyTabMatch) return <PageViewStateScope pageKey="history" providerKey={path} scope={{ routeKey: "history", initialActiveTab: historyTabMatch?.[1] }}><HistorialPage /></PageViewStateScope>;
  if (path === "/lists" || listDetailMatch) return <PageViewStateScope pageKey="lists" providerKey={path} scope={{ routeKey: "lists", initialActiveListId: listDetailMatch?.[1], initialSelectedNewsId: null }}><ListasPage /></PageViewStateScope>;
  if (settingsMatch) return <PageViewStateScope pageKey="settings" providerKey={path} scope={{ routeKey: "settings", initialSectionId: settingsMatch?.[1] ?? null }}><SettingsPage /></PageViewStateScope>;

  if (path === "/forums" || forumsTabMatch || forumDetailMatch || forumDetailTabMatch) {
    const { memory } = usePageMemory("forums", {});
    const tab = forumsTabMatch?.[1] ?? null;
    const forumId = forumDetailTabMatch?.[1] ?? forumDetailMatch?.[1] ?? null;
    const forumTab = forumDetailTabMatch?.[2] ?? null;
    const resolvedRouteForum = forumId ? getForoByRouteId(forumId) : null;
    const resolvedForumId = resolvedRouteForum?.id ?? forumId ?? memory.activeForumId;
    const resolvedTab = tab ?? memory.activeTab;
    const searchParams = new URLSearchParams(location.search);
    const resolvedTopic = searchParams.get("topic") ?? memory.activeTopicFilter;
    const resolvedForumTab = forumTab ?? memory.activeForumTab;
    const routeKey = resolvedForumId ? `forums:detail:${resolvedForumId}:${resolvedForumTab ?? "opiniones"}` : `forums:overview:${resolvedTab ?? "inicio"}:${resolvedTopic ?? "para-ti"}`;
    return <PageViewStateScope pageKey="forums" providerKey={routeKey} scope={{ routeKey, initialActiveTab: resolvedTab, initialActiveForumId: resolvedForumId, initialActiveForumTab: resolvedForumTab, initialActiveTopicFilter: resolvedTopic }}><ForosPage /></PageViewStateScope>;
  }

  if (scopedEntityMatch) return <FeedEntityRoute entityType={scopedEntityMatch[2]} id={scopedEntityMatch[3]} />;
  if (entityMatch) return <FeedEntityRoute entityType={entityMatch[1]} id={entityMatch[2]} />;

  if (profileTabMatch || profileMatch) {
    const rawHandle = decodeURIComponent(profileTabMatch?.[1] ?? profileMatch?.[1] ?? "");
    const tab = profileTabMatch?.[2] ?? null;
    const decodedHandle = rawHandle.replace(/^@+/, "");
    const normalizedHandle = decodedHandle ? `@${decodedHandle}` : "@";
    if (!rawHandle.startsWith("@")) return <NotFoundPage />;
    const { memory } = usePageMemory(`profile:${normalizedHandle}`, {});
    return <PageViewStateScope pageKey={`profile:${normalizedHandle}`} providerKey={`profile:${normalizedHandle}`} scope={{ routeKey: `profile:${normalizedHandle}`, initialActiveTab: tab ?? memory.activeTab }}><ProfilePage profileHandle={normalizedHandle} fallbackProfile={null} showProfileBackButton={location.state?.profileEntryPoint !== "sidebar-menu"} /></PageViewStateScope>;
  }

  return <NotFoundPage />;
}

export default function AppClientRouter() {
  return (
    <AppShellLayout>
      <RoutedContent />
    </AppShellLayout>
  );
}
