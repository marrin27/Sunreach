import { useMemo } from "react";

import { getExploreParaTiTopTrends } from "../../../shared/data/explore";
import {
  notificationPosts,
  notificationsItems,
  notificationSources,
} from "../Notificaciones.data";
import {
  buildNotifications,
  buildPostsById,
  filterNotificationsByTab,
} from "../Notificaciones.logic";

export default function useNotificacionesDerivedData({ activeTab }) {
  const postsById = useMemo(() => buildPostsById(notificationPosts), []);
  const timeReference = useMemo(() => Date.now(), []);
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);

  const notifications = useMemo(
    () => buildNotifications(notificationsItems, timeReference),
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
    notificationSources,
  };
}
