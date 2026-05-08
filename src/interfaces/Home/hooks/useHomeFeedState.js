import { useEffect, useMemo, useRef, useState } from "react";

import { HOME_LIMITS } from "../feature-data/home.limits";
import { CURRENT_PROFILE_HANDLE } from "@/repositories/profile/currentUser";
import { FOLLOWING_PROFILES } from "../../../features/following/repositories/followingRepository";
import { buildForumHomeFeedData } from "../../../features/forums/repositories";
import { normalizeProfileHandle } from "../../../repositories/profile/normalizers";
import { normalizeHomeFeedTab } from "@/application/navigation/tabs/homeFeedTabs";
import {
  buildFollowingProfileIndex,
  buildSubscriptions,
  decorateNews,
  filterTimelineNews,
  listNews,
} from "../feature-data";

/**
 * Owns Home feed loading and derived feed collections.
 *
 * The hook hydrates the selected feed tab from route identity, loads repository
 * news for the main timeline, builds subscription filters, and derives forum
 * feed data from forum repositories.
 *
 * @param {object} params
 * @param {boolean} params.shouldRenderFullLayout Whether feed data should load.
 * @param {string} [params.initialActiveFeedTab="following"] Initial feed tab.
 * @param {string} [params.routeIdentity="home:following"] Route identity used
 * to rehydrate tab state only when the logical route changes.
 * @returns {object} Feed loading state, derived collections, and mutation
 * helpers.
 */
export default function useHomeFeedState({
  shouldRenderFullLayout,
  initialActiveFeedTab = "following",
  routeIdentity = "home:following",
}) {
  const [newsCollection, setNewsCollection] = useState([]);
  const [isLoadingNews, setIsLoadingNews] = useState(true);
  const [newsError, setNewsError] = useState(null);
  const [timeReference, setTimeReference] = useState(() => Date.now());
  const [activeSubscriptionId, setActiveSubscriptionId] = useState(null);
  const [activeFeedTab, setActiveFeedTab] = useState(normalizeHomeFeedTab(initialActiveFeedTab));
  const [activeForumFeedId, setActiveForumFeedId] = useState(null);
  const hydratedFeedRouteRef = useRef(null);

  const news = useMemo(
    () => newsCollection.map((news) => decorateNews(news, timeReference)),
    [newsCollection, timeReference]
  );

  const followingProfileIndex = useMemo(
    () => buildFollowingProfileIndex(FOLLOWING_PROFILES),
    []
  );

  const subscriptions = useMemo(
    () =>
      buildSubscriptions(
        newsCollection,
        followingProfileIndex,
        normalizeProfileHandle
      ),
    [newsCollection, followingProfileIndex]
  );

  const activeSubscription = useMemo(
    () => subscriptions.find((item) => item.id === activeSubscriptionId) ?? null,
    [subscriptions, activeSubscriptionId]
  );

  const timelineNews = useMemo(
    () => filterTimelineNews(news, activeSubscriptionId),
    [news, activeSubscriptionId]
  );
  const forumHomeFeedData = useMemo(
    () =>
      buildForumHomeFeedData({
        currentUserHandle: normalizeProfileHandle(CURRENT_PROFILE_HANDLE),
        activeForumFeedId,
        nowRef: timeReference,
      }),
    [activeForumFeedId, timeReference]
  );
  const { activeForumFeed, feedForumItems, homeFeedNews } = forumHomeFeedData;

  useEffect(() => {
    // `initialActiveFeedTab` is route-derived, while tab clicks are local. Rehydrate
    // only when the route identity changes so intermediate shell renders cannot
    // overwrite a user's current tab selection.
    if (hydratedFeedRouteRef.current === routeIdentity) {
      return;
    }

    hydratedFeedRouteRef.current = routeIdentity;
    setActiveFeedTab(normalizeHomeFeedTab(initialActiveFeedTab));
  }, [initialActiveFeedTab, routeIdentity]);

  useEffect(() => {
    if (!shouldRenderFullLayout) {
      return undefined;
    }

    let isActive = true;

    const loadNews = async () => {
      setIsLoadingNews(true);
      setNewsError(null);

      try {
        const data = await listNews();
        if (!isActive) {
          return;
        }

        // Home intentionally caps the hydrated mock feed here instead of in the
        // repository so other views can request the full backend-like dataset.
        setNewsCollection(data.slice(0, HOME_LIMITS.newsFeedMaxNews));
        setTimeReference(Date.now());
      } catch (error) {
        if (!isActive) {
          return;
        }

        console.error("Failed to load home news", error);
        setNewsError("No se pudieron cargar las noticias. Inténtalo de nuevo más tarde.");
      } finally {
        // Ensure loading state is cleared only if still active
        if (isActive) {
          setIsLoadingNews(false);
        }
      }
    };

    loadNews();

    // The repository is synchronous today, but the effect keeps the async guard
    // because the Home contract already treats feed loading as replaceable I/O.
    return () => {
      isActive = false;
    };
  }, [shouldRenderFullLayout]);

  const appendPublishedNews = (createdNews) => {
    if (!createdNews?.id) {
      return;
    }

    setNewsCollection((previous) => [createdNews, ...previous]);
    setTimeReference(Date.now());
  };

  const updateNewsInCollection = (updatedNews) => {
    if (!updatedNews?.id) {
      return;
    }

    setNewsCollection((previous) =>
      previous.map((entry) => (entry.id === updatedNews.id ? updatedNews : entry))
    );
    setTimeReference(Date.now());
  };

  return {
    isLoadingNews,
    newsError,
    news,
    subscriptions,
    activeSubscription,
    activeSubscriptionId,
    timelineNews,
    activeFeedTab,
    setActiveFeedTab,
    activeForumFeed,
    activeForumFeedId,
    feedForumItems,
    homeFeedNews,
    setActiveForumFeedId,
    setActiveSubscriptionId,
    appendPublishedNews,
    updateNewsInCollection,
  };
}
