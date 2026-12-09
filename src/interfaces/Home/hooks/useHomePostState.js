import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { HOME_LIMITS } from "../feature-data/home.limits";
import { listFollowingUserSummaries } from "@/features/following/repositories/following.repository";
import { normalizeUserHandle } from "@/features/user/repositories";
import {
  HOME_POST_TAB_IDS,
  normalizeHomePostTab,
} from "@/application/routing/tabs/homePostTabs";
import {
  buildFollowingUserIndex,
  buildSubscriptions,
  findFollowedProfile,
  decorateNews,
  filterTimelineNews,
} from "../feature-data";
import { listNewsPage } from "../feature-data/home.api";
import { mergeUniquePageItems } from "@/features/posts/pagination";
import { getInitials } from "@/utils/text";

/**
 * Owns Home post loading and derived post collections.
 *
 * The hook hydrates the selected post tab from route identity, loads repository
 * news for the main timeline, builds subscription filters, and derives forum
 * post data from forum repositories.
 *
 * @param {object} params
 * @param {boolean} params.shouldRenderFullLayout Whether post data should load.
 * @param {string} [params.initialActivePostTab="following"] Initial post tab.
 * @param {string} [params.routeIdentity="home:following"] Route identity used
 * to rehydrate tab state only when the logical route changes.
 * @returns {object} Post loading state, derived collections, the active
 * source's pagination (`newsPagination`), and mutation helpers.
 */
export default function useHomePostState({
  shouldRenderFullLayout,
  initialActivePostTab = "following",
  routeIdentity = "home:following",
}) {
  const [userNewsCollection, setUserNewsCollection] = useState([]);
  const [forumNewsCollection, setForumNewsCollection] = useState([]);
  const [isLoadingNews, setIsLoadingNews] = useState(true);
  const [newsError, setNewsError] = useState(null);
  const [followingUsers, setFollowingUsers] = useState([]);
  const [timeReference, setTimeReference] = useState(() => Date.now());
  const [activeSubscriptionId, setActiveSubscriptionId] = useState(null);
  const [activePostTab, setActivePostTab] = useState(normalizeHomePostTab(initialActivePostTab));
  const [activeForumPostId, setActiveForumPostId] = useState(null);
  const [pageStateBySource, setPageStateBySource] = useState({});
  const hydratedPostRouteRef = useRef(null);

  const activePostSource =
    activePostTab === HOME_POST_TAB_IDS.forums ? "forums" : "users";
  const activeNewsCollection =
    activePostSource === "forums" ? forumNewsCollection : userNewsCollection;

  const news = useMemo(
    () => activeNewsCollection.map((news) => decorateNews(news, timeReference)),
    [activeNewsCollection, timeReference]
  );

  const forumNews = useMemo(
    () => forumNewsCollection.map((news) => decorateNews(news, timeReference)),
    [forumNewsCollection, timeReference]
  );

  const followingUserIndex = useMemo(
    () => buildFollowingUserIndex(followingUsers),
    [followingUsers]
  );

  const userNewsFromFollowedUsers = useMemo(
    () =>
      userNewsCollection.filter((entry) =>
        Boolean(findFollowedProfile(entry, followingUserIndex, normalizeUserHandle))
      ),
    [followingUserIndex, userNewsCollection]
  );

  const subscriptions = useMemo(
    () => buildSubscriptions(followingUsers),
    [followingUsers]
  );

  const activeSubscription = useMemo(
    () => subscriptions.find((item) => item.id === activeSubscriptionId) ?? null,
    [subscriptions, activeSubscriptionId]
  );

  const timelineNews = useMemo(
    () =>
      filterTimelineNews(
        userNewsFromFollowedUsers.map((news) => decorateNews(news, timeReference)),
        activeSubscriptionId,
        followingUserIndex,
        normalizeUserHandle
      ),
    [activeSubscriptionId, timeReference, userNewsFromFollowedUsers, followingUserIndex]
  );

  const postForumItems = useMemo(() => {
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
        initials: getInitials(title),
        avatarUrl: forum.bannerUrl ?? null,
      });
    });

    return Array.from(map.values());
  }, [forumNewsCollection]);

  const activeForumPost = useMemo(
    () => postForumItems.find((forum) => forum.id === activeForumPostId) ?? null,
    [activeForumPostId, postForumItems]
  );

  const homePostNews = useMemo(
    () =>
      activeForumPostId
        ? forumNews.filter((entry) => {
            const forum = entry?.forum;
            const id = String(forum?.id ?? forum?._id ?? forum?.routeSlug ?? "");
            return id === activeForumPostId;
          })
        : forumNews,
    [activeForumPostId, forumNews]
  );

  useEffect(() => {
    // `initialActivePostTab` is route-derived, while tab clicks are local. Rehydrate
    // only when the route identity changes so intermediate shell renders cannot
    // overwrite a user's current tab selection.
    if (hydratedPostRouteRef.current === routeIdentity) {
      return;
    }

    hydratedPostRouteRef.current = routeIdentity;
    setActivePostTab(normalizeHomePostTab(initialActivePostTab));
  }, [initialActivePostTab, routeIdentity]);

  useEffect(() => {
    if (!shouldRenderFullLayout) {
      return undefined;
    }

    let isActive = true;

    const loadFollowingUsers = async () => {
      try {
        const profiles = await listFollowingUserSummaries();
        if (!isActive) {
          return;
        }

        setFollowingUsers(Array.isArray(profiles) ? profiles : []);
      } catch {
        if (!isActive) {
          return;
        }

        setFollowingUsers([]);
      }
    };

    const loadNews = async () => {
      setIsLoadingNews(true);
      setNewsError(null);

      try {
        const page = await listNewsPage({
          source: activePostSource,
          types: ["news"],
          limit: HOME_LIMITS.newsPostMaxNews,
        });
        if (!isActive) {
          return;
        }

        const cappedData = page.items.slice(0, HOME_LIMITS.newsPostMaxNews);
        if (activePostSource === "forums") {
          setForumNewsCollection(cappedData);
        } else {
          setUserNewsCollection(cappedData);
        }

        setPageStateBySource((previous) => ({
          ...previous,
          [activePostSource]: {
            nextCursor: page.nextCursor,
            hasMore: page.hasMore,
            isLoadingMore: false,
            error: null,
          },
        }));

        setTimeReference(Date.now());
      } catch {
        if (!isActive) {
          return;
        }

        setNewsError("Could not load news. Please try again later.");
      } finally {
        // Ensure loading state is cleared only if still active
        if (isActive) {
          setIsLoadingNews(false);
        }
      }
    };

    loadFollowingUsers();
    loadNews();

    // The repository is synchronous today, but the effect keeps the async guard
    // because the Home contract already treats post loading as replaceable I/O.
    return () => {
      isActive = false;
    };
  }, [activePostSource, shouldRenderFullLayout]);

  const activePageState = pageStateBySource[activePostSource] ?? null;

  const loadMoreNews = useCallback(async () => {
    const source = activePostSource;
    const pageState = pageStateBySource[source];
    if (!pageState?.hasMore || !pageState.nextCursor || pageState.isLoadingMore) {
      return;
    }

    const patchPageState = (patch) =>
      setPageStateBySource((previous) => ({
        ...previous,
        [source]: { ...previous[source], ...patch },
      }));
    const setCollection = source === "forums" ? setForumNewsCollection : setUserNewsCollection;

    patchPageState({ isLoadingMore: true, error: null });

    try {
      const page = await listNewsPage({
        source,
        types: ["news"],
        limit: HOME_LIMITS.newsPostMaxNews,
        cursor: pageState.nextCursor,
      });

      setCollection((previous) => mergeUniquePageItems(previous, page.items, (item) => item?.id));
      patchPageState({
        nextCursor: page.nextCursor,
        hasMore: page.hasMore,
        isLoadingMore: false,
        error: null,
      });
      setTimeReference(Date.now());
    } catch (error) {
      patchPageState({ isLoadingMore: false, error });
    }
  }, [activePostSource, pageStateBySource]);

  const newsPagination = {
    hasMore: Boolean(activePageState?.hasMore),
    isLoading: Boolean(activePageState?.isLoadingMore),
    error: activePageState?.error ?? null,
    onLoadMore: loadMoreNews,
  };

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
    newsPagination,
    news,
    subscriptions,
    activeSubscription,
    activeSubscriptionId,
    timelineNews,
    activePostTab,
    setActivePostTab,
    activeForumPost,
    activeForumPostId,
    postForumItems,
    homePostNews,
    setActiveForumPostId,
    setActiveSubscriptionId,
    appendPublishedNews,
    updateNewsInCollection,
  };
}
