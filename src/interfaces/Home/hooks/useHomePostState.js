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
import { filterNewsByForum, useJoinedForums } from "@/features/forums";
import { useAuthenticatedUser } from "@/application/auth/useAuthenticatedUser";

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
  // Each source (users, forums) loads once; switching tabs reuses what was loaded
  // instead of reloading and flashing the loading state again.
  const [loadedSources, setLoadedSources] = useState({});
  const [newsErrors, setNewsErrors] = useState({});
  const [reloadToken, setReloadToken] = useState(0);
  const [isLoadingSubscriptions, setIsLoadingSubscriptions] = useState(true);
  const [followingUsers, setFollowingUsers] = useState([]);
  const authenticatedUser = useAuthenticatedUser();
  const { forums: joinedForums, isLoading: isLoadingForumItems } = useJoinedForums({
    enabled: shouldRenderFullLayout,
  });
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
  const isLoadingNews = !loadedSources[activePostSource] && !newsErrors[activePostSource];
  const newsError = newsErrors[activePostSource] ?? null;
  const authenticatedUserId = String(authenticatedUser?.id ?? authenticatedUser?._id ?? "");

  const news = useMemo(
    () => activeNewsCollection.map((news) => decorateNews(news, timeReference)),
    [activeNewsCollection, timeReference]
  );

  const forumNews = useMemo(
    () => forumNewsCollection.map((news) => decorateNews(news, timeReference)),
    [forumNewsCollection, timeReference]
  );

  // The Home "following" timeline also shows the user's own posts, and the
  // filter bar can narrow it to them, so the user joins the followed profiles.
  const feedUsers = useMemo(() => {
    const ownId = String(authenticatedUser?.id ?? authenticatedUser?._id ?? "");
    if (!ownId) {
      return followingUsers;
    }

    const ownProfile = {
      id: ownId,
      handle: authenticatedUser.handle ?? null,
      displayName: authenticatedUser.displayName ?? authenticatedUser.handle ?? "",
      avatarUrl: authenticatedUser.avatarUrl ?? null,
      hasUnseenContent: false,
      isCurrentUser: true,
    };

    return [
      ownProfile,
      ...followingUsers.filter((profile) => String(profile?.id ?? "") !== ownId),
    ];
  }, [authenticatedUser, followingUsers]);

  const followingUserIndex = useMemo(
    () => buildFollowingUserIndex(feedUsers),
    [feedUsers]
  );

  const userNewsFromFollowedUsers = useMemo(
    () =>
      userNewsCollection.filter((entry) =>
        Boolean(findFollowedProfile(entry, followingUserIndex, normalizeUserHandle))
      ),
    [followingUserIndex, userNewsCollection]
  );

  const subscriptions = useMemo(
    () => buildSubscriptions(feedUsers),
    [feedUsers]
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

  // Built from the forums the user belongs to, not from the loaded posts: a
  // forum without recent news must still be selectable.
  const postForumItems = useMemo(
    () =>
      joinedForums.map((forum) => ({
        id: String(forum.id),
        title: forum.title,
        displayName: forum.title,
        initials: getInitials(forum.title),
        avatarUrl: forum.bannerUrl ?? null,
      })),
    [joinedForums]
  );

  const activeForumPost = useMemo(
    () => postForumItems.find((forum) => forum.id === activeForumPostId) ?? null,
    [activeForumPostId, postForumItems]
  );

  const homePostNews = useMemo(
    () => filterNewsByForum(forumNews, activeForumPostId),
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

  // Followed profiles load once per session (not per tab), and the filter bar
  // waits for them so it never shows a partial list that then grows.
  useEffect(() => {
    if (!shouldRenderFullLayout) {
      return undefined;
    }

    let isActive = true;
    setIsLoadingSubscriptions(true);

    listFollowingUserSummaries()
      .then((profiles) => {
        if (isActive) {
          setFollowingUsers(Array.isArray(profiles) ? profiles : []);
        }
      })
      .catch(() => {
        if (isActive) {
          setFollowingUsers([]);
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoadingSubscriptions(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [authenticatedUserId, reloadToken, shouldRenderFullLayout]);

  // Switching tab always loads that source again and hides what it showed before,
  // so the user never sees the previous content replaced a moment later.
  useEffect(() => {
    if (!shouldRenderFullLayout) {
      return undefined;
    }

    let isActive = true;
    const source = activePostSource;

    setLoadedSources((previous) => ({ ...previous, [source]: false }));
    setNewsErrors((previous) => ({ ...previous, [source]: null }));
    if (source === "forums") {
      setForumNewsCollection([]);
    } else {
      setUserNewsCollection([]);
    }

    listNewsPage({
      source,
      types: ["news"],
      limit: HOME_LIMITS.newsPostMaxNews,
    })
      .then((page) => {
        if (!isActive) {
          return;
        }

        const cappedData = page.items.slice(0, HOME_LIMITS.newsPostMaxNews);
        if (source === "forums") {
          setForumNewsCollection(cappedData);
        } else {
          setUserNewsCollection(cappedData);
        }

        setPageStateBySource((previous) => ({
          ...previous,
          [source]: {
            nextCursor: page.nextCursor,
            hasMore: page.hasMore,
            isLoadingMore: false,
            error: null,
          },
        }));

        setLoadedSources((previous) => ({ ...previous, [source]: true }));
        setTimeReference(Date.now());
      })
      .catch(() => {
        if (isActive) {
          setNewsErrors((previous) => ({
            ...previous,
            [source]: "Could not load news. Please try again later.",
          }));
        }
      });

    return () => {
      isActive = false;
    };
  }, [activePostSource, reloadToken, shouldRenderFullLayout]);

  const reloadNews = useCallback(() => {
    setReloadToken((token) => token + 1);
  }, []);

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
    isLoadingForumItems,
    isLoadingSubscriptions,
    reloadNews,
    homePostNews,
    setActiveForumPostId,
    setActiveSubscriptionId,
    appendPublishedNews,
    updateNewsInCollection,
  };
}
