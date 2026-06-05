import { useEffect, useMemo, useState } from "react";

import { getExploreParaTiTopTrends } from "../../../features/explore/repositories/explore.repository";
import {
  NOTIFICATION_ITEMS,
  NOTIFICATION_NEWS,
  NOTIFICATION_SOURCES,
  listNotificationItems,
  listNotificationNews,
  listNotificationSources,
} from "../../../features/notifications/repositories/notificationRepository";
import {
  buildNotifications,
  buildNewsById,
  filterNotificationsByTab,
} from "../feature-data/notifications.selectors";

/**
 * Builds memoized notification view data for the active tab.
 *
 * The time reference is captured once per mount so relative notification labels
 * stay stable while the user scrolls or opens detail panels.
 *
 * @param {Object} options - Derived data inputs.
 * @param {string} options.activeTab - Current notification tab id.
 * @returns {{newsById: Map<string, Object>, filteredNotifications: Array<Object>, topExploreTrends: Array<Object>, notificationSources: Array<Object>}} Derived notification data.
 */
export default function useNotificationsDerivedData({ activeTab }) {
  const [notificationNews, setNotificationNews] = useState(NOTIFICATION_NEWS);
  const [notificationItems, setNotificationItems] = useState(NOTIFICATION_ITEMS);
  const [notificationSources, setNotificationSources] = useState(NOTIFICATION_SOURCES);
  const newsById = useMemo(() => buildNewsById(notificationNews), [notificationNews]);
  const timeReference = useMemo(() => Date.now(), []);
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);

  useEffect(() => {
    let isActive = true;

    async function loadNotificationsData() {
      const [nextNews, nextItems, nextSources] = await Promise.all([
        listNotificationNews(),
        listNotificationItems(),
        listNotificationSources(),
      ]);

      if (!isActive) {
        return;
      }

      setNotificationNews(nextNews);
      setNotificationItems(nextItems);
      setNotificationSources(nextSources);
    }

    loadNotificationsData();

    return () => {
      isActive = false;
    };
  }, []);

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
  };
}
