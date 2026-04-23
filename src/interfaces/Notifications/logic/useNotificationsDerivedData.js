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
} from "../feature-data/notifications.repository";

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
