import { useEffect, useMemo, useRef, useState } from "react";

import { HOME_LIMITS } from "../feature-data/home.limits";
import { listFollowingProfiles } from "../../../features/following/repositories/followingRepository";
import { normalizeProfileHandle } from "../../../repositories/profile/normalizers";
import {
  HOME_FEED_TAB_IDS,
  normalizeHomeFeedTab,
} from "@/application/navigation/tabs/homeFeedTabs";
import {
  buildFollowingProfileIndex,
  buildSubscriptions,
  decorateNews,
  filterTimelineNews,
} from "../feature-data";
import { listNews } from "../feature-data/home.api";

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
  const [userNewsCollection, setUserNewsCollection] = useState([]);
  const [forumNewsCollection, setForumNewsCollection] = useState([]);
  const [isLoadingNews, setIsLoadingNews] = useState(true);
  const [newsError, setNewsError] = useState(null);
  const [followingProfiles, setFollowingProfiles] = useState([]);
  const [timeReference, setTimeReference] = useState(() => Date.now());
  const [activeSubscriptionId, setActiveSubscriptionId] = useState(null);
  const [activeFeedTab, setActiveFeedTab] = useState(normalizeHomeFeedTab(initialActiveFeedTab));
  const [activeForumFeedId, setActiveForumFeedId] = useState(null);
  const hydratedFeedRouteRef = useRef(null);

  const activeFeedSource =
    activeFeedTab === HOME_FEED_TAB_IDS.forums ? "forums" : "users";
  const activeNewsCollection =
    activeFeedSource === "forums" ? forumNewsCollection : userNewsCollection;

  const news = useMemo(
    () => activeNewsCollection.map((news) => decorateNews(news, timeReference)),
    [activeNewsCollection, timeReference]
  );

  const userNews = useMemo(
    () => userNewsCollection.map((news) => decorateNews(news, timeReference)),
    [userNewsCollection, timeReference]
  );

  const forumNews = useMemo(
    () => forumNewsCollection.map((news) => decorateNews(news, timeReference)),
    [forumNewsCollection, timeReference]
  );

  const followingProfileIndex = useMemo(
    () => buildFollowingProfileIndex(followingProfiles),
    [followingProfiles]
  );

  const userNewsFromFollowedProfiles = useMemo(
    () =>
      userNewsCollection.filter((entry) => {
        const normalizedHandle = entry.handle
          ? normalizeProfileHandle(entry.handle, entry.id)
          : null;

        return Boolean(
          (normalizedHandle && followingProfileIndex.get(normalizedHandle)) ||
            followingProfileIndex.get(entry.authorId) ||
            followingProfileIndex.get(entry.id) ||
            (entry.displayName
              ? followingProfileIndex.get(String(entry.displayName).toLowerCase())
              : null)
        );
      }),
    [followingProfileIndex, userNewsCollection]
  );

  const subscriptions = useMemo(
    () =>
      buildSubscriptions(
        userNewsFromFollowedProfiles,
        followingProfileIndex,
        normalizeProfileHandle
      ),
    [userNewsFromFollowedProfiles, followingProfileIndex]
  );

  const activeSubscription = useMemo(
    () => subscriptions.find((item) => item.id === activeSubscriptionId) ?? null,
    [subscriptions, activeSubscriptionId]
  );

  const timelineNews = useMemo(
    () =>
      filterTimelineNews(
        userNewsFromFollowedProfiles.map((news) => decorateNews(news, timeReference)),
        activeSubscriptionId
      ),
    [activeSubscriptionId, timeReference, userNewsFromFollowedProfiles]
  );

  const feedForumItems = useMemo(() => {
    const map = new Map();

    forumNewsCollection.forEach((entry) => {
      const forum = entry?.forum;
      const id = String(forum?.id ?? forum?._id ?? forum?.routeSlug ?? "");
      if (!id || map.has(id)) {
        return;
      }

      const title = forum.title ?? forum.routeSlug ?? id;
      map.set(id, {
        id,
        title,
        displayName: title,
        initials: title
          .split(" ")
          .slice(0, 2)
          .map((token) => token[0])
          .join("")
          .toUpperCase(),
        avatarUrl: forum.bannerUrl ?? null,
      });
    });

    return Array.from(map.values());
  }, [forumNewsCollection]);

  const activeForumFeed = useMemo(
    () => feedForumItems.find((forum) => forum.id === activeForumFeedId) ?? null,
    [activeForumFeedId, feedForumItems]
  );

  const homeFeedNews = useMemo(
    () =>
      activeForumFeedId
        ? forumNews.filter((entry) => {
            const forum = entry?.forum;
            const id = String(forum?.id ?? forum?._id ?? forum?.routeSlug ?? "");
            return id === activeForumFeedId;
          })
        : forumNews,
    [activeForumFeedId, forumNews]
  );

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

    const loadFollowingProfiles = async () => {
      try {
        const profiles = await listFollowingProfiles();
        if (!isActive) {
          return;
        }

        setFollowingProfiles(Array.isArray(profiles) ? profiles : []);
      } catch (error) {
        if (!isActive) {
          return;
        }

        console.error("Failed to load followed users", error);
        setFollowingProfiles([]);
      }
    };

    const loadNews = async () => {
      setIsLoadingNews(true);
      setNewsError(null);

      try {
        const data = await listNews({
          source: activeFeedSource,
          types: ["news"],
          limit: HOME_LIMITS.newsFeedMaxNews,
        });
        if (!isActive) {
          return;
        }

        const cappedData = data.slice(0, HOME_LIMITS.newsFeedMaxNews);
        if (activeFeedSource === "forums") {
          setForumNewsCollection(cappedData);
        } else {
          setUserNewsCollection(cappedData);
        }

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

    loadFollowingProfiles();
    loadNews();

    // The repository is synchronous today, but the effect keeps the async guard
    // because the Home contract already treats feed loading as replaceable I/O.
    return () => {
      isActive = false;
    };
  }, [activeFeedSource, shouldRenderFullLayout]);

  const appendPublishedNews = (createdNews) => {
    if (!createdNews?.id) {
      return;
    }

    setUserNewsCollection((previous) => [createdNews, ...previous]);
    setTimeReference(Date.now());
  };

  const updateNewsInCollection = (updatedNews) => {
    if (!updatedNews?.id) {
      return;
    }

    setUserNewsCollection((previous) =>
      previous.map((entry) => (entry.id === updatedNews.id ? updatedNews : entry))
    );
    setForumNewsCollection((previous) =>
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
