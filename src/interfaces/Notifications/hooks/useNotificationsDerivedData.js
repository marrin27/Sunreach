import { useCallback, useEffect, useMemo, useState } from "react";

import useTopExploreTrends from "@/features/explore/hooks/useTopExploreTrends";
import {
  listNotificationItemsPage,
  listNotificationNews,
  listNotificationSources,
} from "@/features/notifications/repositories/notification.repository";
import {
  buildNotifications,
  buildNewsById,
  filterNotificationsByTab,
} from "../feature-data/notifications.selectors";

/**
 * Builds memoized notification view data for the active tab.
 *
 * The time reference is captured once per mount so relative notification labels
 * stay stable while the user scrolls or opens detail panels. Notifications are
 * loaded page by page with the backend cursor; `loadMoreNotifications` appends
 * the next page instead of replacing the list.
 *
 * @param {Object} options - Derived data inputs.
 * @param {string} options.activeTab - Current notification tab id.
 * @returns {Object} Derived notification data, pagination state and loader.
 */
export default function useNotificationsDerivedData({ activeTab }) {
  const [notificationNews, setNotificationNews] = useState([]);
  const [notificationItems, setNotificationItems] = useState([]);
  const [notificationSources, setNotificationSources] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMoreNotifications, setHasMoreNotifications] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const newsById = useMemo(() => buildNewsById(notificationNews), [notificationNews]);
  const timeReference = useMemo(() => Date.now(), []);
  const topExploreTrends = useTopExploreTrends();

  useEffect(() => {
    let isActive = true;

    async function loadNotificationsData() {
      try {
        const [nextNews, nextPage, nextSources] = await Promise.all([
          listNotificationNews(),
          listNotificationItemsPage(),
          listNotificationSources(),
        ]);

        if (!isActive) {
          return;
        }

        setNotificationNews(nextNews);
        setNotificationItems(nextPage.items);
        setNotificationSources(nextSources);
        setNextCursor(nextPage.nextCursor);
        setHasMoreNotifications(nextPage.hasMore);
      } catch (error) {
        if (isActive) {
          setLoadError(error ?? new Error("Unable to load notifications"));
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadNotificationsData();

    return () => {
      isActive = false;
    };
  }, []);

  const loadMoreNotifications = useCallback(async () => {
    if (!hasMoreNotifications || isLoadingMore) {
      return;
    }

    setIsLoadingMore(true);

    try {
      const nextPage = await listNotificationItemsPage({ cursor: nextCursor });
      setNotificationItems((previous) => {
        const seen = new Set(previous.map((item) => String(item.id)));
        const appended = nextPage.items.filter(
          (item) => !seen.has(String(item.id))
        );

        return appended.length ? [...previous, ...appended] : previous;
      });
      setNextCursor(nextPage.nextCursor);
      setHasMoreNotifications(nextPage.hasMore);
    } catch (error) {
      setLoadError(error ?? new Error("Unable to load more notifications"));
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMoreNotifications, isLoadingMore, nextCursor]);

  const notifications = useMemo(
    () => buildNotifications(notificationItems, timeReference),
    [notificationItems, timeReference]
  );

  const filteredNotifications = useMemo(
    () => filterNotificationsByTab(notifications, activeTab),
    [activeTab, notifications]
  );

  return {
    newsById,
    filteredNotifications,
    topExploreTrends,
    notificationSources,
    hasMoreNotifications,
    isLoading,
    isLoadingMore,
    loadMoreNotifications,
    loadError,
  };
}