import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useFeedback } from "@/components/feedback/contexts";
import { usePostInteraction } from "@/components/posts/contexts";
import { useUserLists } from "@/features/lists/contexts/ListsUserContext";
import { useI18n } from "@/i18n/I18nContext";
import { getCurrentUser } from "@/features/user/repositories/currentUser";
import { listPublicListsByUser } from "@/features/lists/repositories/lists.repository";
import { getListDisplayName } from "@/features/lists/model/listFormatting";
import { fetchProfileTimelinePage } from "../../../feature-data/profile.timeline.api";
import { createProfilePostBehaviorContract } from "../../../adapters/ProfilePostAdapter";
import { buildProfileTabPath } from "@/application/routing/viewPaths";
import { PAGE_LIMITS } from "@/config/pagination.config";

const PROFILE_OPINION_PAGE_LIMIT = PAGE_LIMITS.profileOpinions;

function mergeUnique(items, nextItems) {
  const seen = new Set(items.map((item) => String(item.id ?? item.publicId)));
  const appended = nextItems.filter(
    (item) => !seen.has(String(item.id ?? item.publicId))
  );

  return appended.length ? [...items, ...appended] : items;
}

/**
 * Controls Profile timeline tabs and post behavior contracts.
 *
 * Profile timelines open routed post detail via behavior contracts.
 * Local embedded detail fallback has been removed.
 *
 * The news timeline starts from the profile's `recentNews` preview and is
 * completed with `GET /users/{userId}/posts`; the opinions tab loads its own
 * opinion page on demand. The lists tab of someone else's profile loads that
 * user's public lists on demand; the own profile keeps using the user's lists.
 *
 * @param {Object} options - Timeline controller inputs.
 * @param {Object} options.profile - Current profile entity.
 * @param {string} [options.profileUserId] - Backend user id.
 * @param {string} options.activeTab - Current profile tab.
 * @param {Function} options.onTabChange - Parent tab change callback.
 * @param {Function} options.onRememberState - Parent state persistence callback.
 * @returns {Object} Timeline data, post contracts, and handlers.
 */
export default function useProfileTimelineController({
  profile,
  profileUserId,
  isOwnProfile: explicitIsOwnProfile,
  activeTab,
  onTabChange,
  onRememberState,
}) {
  const { openPostDetail } = usePostInteraction();
  const { lists: savedLists, saveList, unsaveList } = useUserLists();
  const { t } = useI18n();
  const { showFeedback } = useFeedback();

  const normalizedUserHandle = profile?.handle?.toLowerCase() ?? "";
  const normalizedProfileUserId = String(profileUserId ?? "").trim();
  const publicListsLookupKey = normalizedProfileUserId || normalizedUserHandle;
  const profileKey = publicListsLookupKey;
  const isOwnProfile =
    typeof explicitIsOwnProfile === "boolean"
      ? explicitIsOwnProfile
      : normalizedUserHandle === (getCurrentUser()?.handle ?? "").toLowerCase();

  const [timelineEntries, setTimelineEntries] = useState(profile?.timeline ?? []);
  const [timelineCursor, setTimelineCursor] = useState(null);
  const [hasMoreTimeline, setHasMoreTimeline] = useState(
    Boolean(profile?.hasMoreNews)
  );
  const [isLoadingTimeline, setIsLoadingTimeline] = useState(false);
  const [timelineError, setTimelineError] = useState(null);

  const [opinionEntries, setOpinionEntries] = useState([]);
  const [opinionsError, setOpinionsError] = useState(null);
  const [isLoadingOpinions, setIsLoadingOpinions] = useState(false);
  const [opinionsCursor, setOpinionsCursor] = useState(null);
  const [hasMoreOpinions, setHasMoreOpinions] = useState(false);
  const [isLoadingMoreOpinions, setIsLoadingMoreOpinions] = useState(false);
  const [moreOpinionsError, setMoreOpinionsError] = useState(null);
  const opinionsLoadedRef = useRef(false);
  const [opinionsLoaded, setOpinionsLoaded] = useState(false);

  const [publicLists, setPublicLists] = useState([]);
  const [listsError, setListsError] = useState(null);
  const [isLoadingLists, setIsLoadingLists] = useState(false);
  const listsLoadedRef = useRef(false);
  const [listsLoaded, setListsLoaded] = useState(false);

  useEffect(() => {
    setTimelineEntries(Array.isArray(profile?.timeline) ? profile.timeline : []);
    setTimelineCursor(null);
    setHasMoreTimeline(Boolean(profile?.hasMoreNews));
    setTimelineError(null);
    setOpinionEntries([]);
    setOpinionsError(null);
    setOpinionsCursor(null);
    setHasMoreOpinions(false);
    setMoreOpinionsError(null);
    opinionsLoadedRef.current = false;
    setOpinionsLoaded(false);
    setPublicLists([]);
    setListsError(null);
    listsLoadedRef.current = false;
    setListsLoaded(false);
  }, [profile?.hasMoreNews, profile.timeline, profileKey]);

  const loadMoreTimeline = useCallback(async () => {
    if (!normalizedProfileUserId || !hasMoreTimeline || isLoadingTimeline) {
      return;
    }

    setIsLoadingTimeline(true);

    try {
      const page = await fetchProfileTimelinePage(normalizedProfileUserId, {
        cursor: timelineCursor,
        types: ["news"],
      });

      setTimelineEntries((previous) => mergeUnique(previous, page.items));
      setTimelineCursor(page.nextCursor);
      setHasMoreTimeline(page.hasMore);
    } catch (error) {
      setTimelineError(error ?? new Error("Unable to load more posts"));
    } finally {
      setIsLoadingTimeline(false);
    }
  }, [hasMoreTimeline, isLoadingTimeline, normalizedProfileUserId, timelineCursor]);

  useEffect(() => {
    if (activeTab !== "opinions" || !normalizedProfileUserId || opinionsLoadedRef.current) {
      return undefined;
    }

    let isActive = true;
    opinionsLoadedRef.current = true;
    setIsLoadingOpinions(true);

    fetchProfileTimelinePage(normalizedProfileUserId, {
      types: ["opinion"],
      limit: PROFILE_OPINION_PAGE_LIMIT,
    })
      .then((page) => {
        if (isActive) {
          setOpinionEntries(page.items);
          setOpinionsCursor(page.nextCursor);
          setHasMoreOpinions(page.hasMore);
        }
      })
      .catch((error) => {
        if (isActive) {
          setOpinionsError(error ?? new Error("Unable to load opinions"));
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoadingOpinions(false);
          setOpinionsLoaded(true);
        }
      });

    return () => {
      isActive = false;
    };
  }, [activeTab, normalizedProfileUserId, profileKey]);

  const loadMoreOpinions = useCallback(async () => {
    if (!normalizedProfileUserId || !hasMoreOpinions || !opinionsCursor || isLoadingMoreOpinions) {
      return;
    }

    setIsLoadingMoreOpinions(true);
    setMoreOpinionsError(null);

    try {
      const page = await fetchProfileTimelinePage(normalizedProfileUserId, {
        cursor: opinionsCursor,
        types: ["opinion"],
        limit: PROFILE_OPINION_PAGE_LIMIT,
      });

      setOpinionEntries((previous) => mergeUnique(previous, page.items));
      setOpinionsCursor(page.nextCursor);
      setHasMoreOpinions(page.hasMore);
    } catch (error) {
      setMoreOpinionsError(error ?? new Error("Unable to load more opinions"));
    } finally {
      setIsLoadingMoreOpinions(false);
    }
  }, [hasMoreOpinions, isLoadingMoreOpinions, normalizedProfileUserId, opinionsCursor]);

  const shouldLoadPublicLists = activeTab === "lists" && !isOwnProfile;

  useEffect(() => {
    if (!shouldLoadPublicLists || !publicListsLookupKey || listsLoadedRef.current) {
      return undefined;
    }

    let isActive = true;
    listsLoadedRef.current = true;
    setIsLoadingLists(true);

    listPublicListsByUser(publicListsLookupKey)
      .then((lists) => {
        if (isActive) {
          setPublicLists(lists);
        }
      })
      .catch((error) => {
        if (isActive) {
          setListsError(error ?? new Error("Unable to load lists"));
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoadingLists(false);
          setListsLoaded(true);
        }
      });

    return () => {
      isActive = false;
      // A cancelled request must be allowed to run again on the next visit.
      listsLoadedRef.current = false;
    };
  }, [profileKey, publicListsLookupKey, shouldLoadPublicLists]);

  const profileOpinions = useMemo(() => {
    return normalizedProfileUserId ? opinionEntries : [];
  }, [normalizedProfileUserId, opinionEntries]);

  const profileLists = useMemo(() => {
    if (isOwnProfile) {
      return savedLists.filter((list) => list.createdBy?.isCurrentUser);
    }

    return publicLists;
  }, [isOwnProfile, publicLists, savedLists]);

  const buildProfileRouteContext = useCallback(
    (entry) => {
      const handleValue = entry?.handle ?? profile?.handle;
      if (!handleValue) {
        return null;
      }

      return {
        handle: String(handleValue).replace(/^@+/, ""),
        scopeType: "handle",
      };
    },
    [profile?.handle]
  );

  const profileNewsPostBehaviorContract = useMemo(
    () =>
      createProfilePostBehaviorContract({
        entityType: "news",
        openPostDetail,
        resolveRouteContext: buildProfileRouteContext,
        originPath: buildProfileTabPath(profile?.handle, activeTab),
        rememberProfileState: onRememberState,
      }),
    [activeTab, buildProfileRouteContext, onRememberState, openPostDetail, profile?.handle]
  );

  const profileOpinionPostBehaviorContract = useMemo(
    () =>
      createProfilePostBehaviorContract({
        entityType: "opinion",
        openPostDetail,
        resolveRouteContext: buildProfileRouteContext,
        originPath: buildProfileTabPath(profile?.handle, activeTab),
        rememberProfileState: onRememberState,
      }),
    [activeTab, buildProfileRouteContext, onRememberState, openPostDetail, profile?.handle]
  );

  const handleTabChange = useCallback(
    (tabId) => {
      if (tabId === activeTab) {
        return;
      }

      onTabChange?.(tabId);
      onRememberState?.({
        activeTab: tabId,
      });
    },
    [activeTab, onRememberState, onTabChange]
  );

  const savedListIds = useMemo(
    // Lists only loaded to be viewed (`isExternal`) are not saved.
    () => new Set(savedLists.filter((list) => !list.isExternal).map((list) => list.id)),
    [savedLists]
  );

  const handleToggleSaveList = useCallback(
    async (event, list) => {
      event?.stopPropagation();
      if (!list?.id) {
        return;
      }

      if (savedListIds.has(list.id)) {
        try {
          await unsaveList(list.id);
          showFeedback({
            message: t(
              "lists.feedback.removedSaved",
              { name: getListDisplayName(list, t) },
              `List "${getListDisplayName(list, t)}" removed from saved`
            ),
          });
        } catch {
          showFeedback({ message: t("lists.errors.actionFailed", {}, "The list action could not be completed.") });
        }
        return;
      }

      try {
        await saveList(list);
        showFeedback({
          message: t(
            "lists.feedback.saved",
            { name: getListDisplayName(list, t) },
            `List "${getListDisplayName(list, t)}" saved`
          ),
        });
      } catch (error) {
        showFeedback({ message: t("lists.errors.actionFailed", {}, "The list action could not be completed.") });
        console.error("Public list could not be saved", error);
      }
    },
    [saveList, savedListIds, showFeedback, t, unsaveList]
  );

  return {
    timelineEntries,
    profileOpinions,
    profileLists,
    isOwnProfile,
    savedListIds,
    hasMoreTimeline,
    isLoadingTimeline,
    timelineError,
    // Derived so the first render of the opinions tab already reports loading.
    isLoadingOpinions:
      isLoadingOpinions ||
      (activeTab === "opinions" && Boolean(normalizedProfileUserId) && !opinionsLoaded),
    opinionsError,
    hasMoreOpinions,
    isLoadingMoreOpinions,
    moreOpinionsError,
    loadMoreOpinions,
    // Derived so the first render of the lists tab already reports loading.
    isLoadingLists:
      isLoadingLists ||
      (shouldLoadPublicLists && Boolean(publicListsLookupKey) && !listsLoaded && !listsError),
    listsError,
    loadMoreTimeline,
    profileNewsPostBehaviorContract,
    profileOpinionPostBehaviorContract,
    handleTabChange,
    handleToggleSaveList,
  };
}