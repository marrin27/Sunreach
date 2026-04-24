import { useEffect, useMemo, useRef, useState } from "react";

import { LIMITS } from "../../../shared/constants/constants";
import { CURRENT_PROFILE_HANDLE } from "../../../shared/domain/profiles";
import { FOLLOWING_PROFILES } from "../../../features/following/repositories/followingRepository";
import { buildForumHomeFeedData } from "../../../features/forums/repositories/forum";
import { normalizeProfileHandle } from "../../../shared/repositories/profile/normalizers";
<<<<<<< HEAD
import { normalizeHomeFeedTab } from "../../../platform/next/navigation/homeFeedTabs";
=======
import { normalizeHomeFeedTab } from "../../../app/next/navigation/homeFeedTabs";
>>>>>>> improving_ui
import {
  buildFollowingProfileIndex,
  buildSubscriptions,
  decorateNews,
  filterTimelineNews,
  listNews,
} from "../feature-data";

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

        setNewsCollection(data.slice(0, LIMITS.newsFeedMaxNews));
        setTimeReference(Date.now());
      } catch (error) {
        if (!isActive) {
          return;
        }

        console.error("Error al cargar las noticias", error);
        setNewsError("No se pudieron cargar las noticias. Inténtalo de nuevo más tarde.");
      } finally {
        if (isActive) {
          setIsLoadingNews(false);
        }
      }
    };

    loadNews();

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
