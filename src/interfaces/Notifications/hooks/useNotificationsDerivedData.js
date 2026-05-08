import { useMemo } from "react";

import { getExploreParaTiTopTrends } from "../../../features/explore/repositories/exploreRepository";
import {
  NOTIFICATION_ITEMS,
  NOTIFICATION_NEWS,
  NOTIFICATION_SOURCES,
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
  const newsById = useMemo(() => buildNewsById(NOTIFICATION_NEWS), []);
  const timeReference = useMemo(() => Date.now(), []);
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);

  const notifications = useMemo(
    () => buildNotifications(NOTIFICATION_ITEMS, timeReference),
    [timeReference]
  );

  const filteredNotifications = useMemo(
    () => filterNotificationsByTab(notifications, activeTab),
    [activeTab, notifications]
  );

  return {
    newsById,
    filteredNotifications,
    topExploreTrends,
    notificationSources: NOTIFICATION_SOURCES,
  };
}
