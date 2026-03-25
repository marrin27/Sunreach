import { useMemo } from "react";

import { getExploreParaTiTopTrends } from "../../../shared/repositories/exploreRepository";
import {
  NOTIFICATION_ITEMS,
  NOTIFICATION_POSTS,
  NOTIFICATION_SOURCES,
} from "../../../shared/repositories/notificationRepository";
import {
  buildNotifications,
  buildPostsById,
  filterNotificationsByTab,
} from "../notificationsController";

export default function useNotificationsDerivedData({ activeTab }) {
  const postsById = useMemo(() => buildPostsById(NOTIFICATION_POSTS), []);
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
    postsById,
    filteredNotifications,
    topExploreTrends,
    notificationSources: NOTIFICATION_SOURCES,
  };
}
