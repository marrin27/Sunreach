import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Notificaciones.module.css";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import AsideSearch from "../../components/AsideSearch";
import FeaturedSourcesPanel from "../../components/FeaturedSourcesPanel";
import { TrendPanel } from "../../components/TrendPanel";
import { PostDetailPanel } from "../../components/PostDetailPanel";
import {
  notificationPosts,
  notificationsItems,
  notificationsTabs,
  notificationSources,
} from "./Notificaciones.data";
import { getExploreParaTiTopTrends } from "../../shared/data/explore";
import { formatRelativeTime } from "../../shared/utils/date";
import { getProfileByHandle } from "../../shared/data/profiles";
import useParallelAsideScroll from "../../shared/utils/useParallelAsideScroll";

const MAX_PREVIEW_LENGTH = 160;

const getPreviewText = (value) => {
  if (!value) {
    return "";
  }

  const firstLine = value.split("\n")[0] ?? "";
  if (firstLine.length <= MAX_PREVIEW_LENGTH) {
    return firstLine;
  }

  return `${firstLine.slice(0, MAX_PREVIEW_LENGTH)}…`;
};

export default function NotificacionesPage({
  activeSection,
  onNavigateSection,
  onLogout,
  onRequestAddNews,
  onOpenProfile,
  onRememberState,
  initialActiveTab = "todos",
  initialScrollTop = 0,
  isProfileNavActive = false,
  onSubmitGlobalSearch,
}) {
  const [activeTab, setActiveTab] = useState(initialActiveTab ?? "todos");
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [selectedCommentId, setSelectedCommentId] = useState(null);
  const [seenNotificationIds, setSeenNotificationIds] = useState(() => new Set());
  const inViewNotificationIdsRef = useRef(new Set());
  const scrollContainerRef = useRef(null);
  const contentRegionRef = useRef(null);
  const asideRef = useRef(null);
  const latestScrollTopRef = useRef(initialScrollTop ?? 0);
  const pendingScrollTopRef = useRef(initialScrollTop ?? 0);
  const didRestoreScrollRef = useRef(false);
  const didRememberRef = useRef(false);
  const timeReference = useMemo(() => Date.now(), []);
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);

  useParallelAsideScroll({ asideRef, scrollContainerRef: contentRegionRef });

  const postsById = useMemo(() => {
    const map = new Map();
    notificationPosts.forEach((post) => {
      map.set(String(post.id), post);
    });
    return map;
  }, []);

  const notifications = useMemo(
    () =>
      notificationsItems.map((notification) => ({
        ...notification,
        time: formatRelativeTime(notification.postedAt, {
          now: timeReference,
        }),
        previewText: getPreviewText(notification.contentText),
      })),
    [timeReference]
  );

  const filteredNotifications = useMemo(() => {
    if (activeTab === "todos") {
      return notifications;
    }
    return notifications.filter((notification) => notification.type === activeTab);
  }, [activeTab, notifications]);

  useLayoutEffect(() => {
    const node = scrollContainerRef.current;
    if (!node) {
      return undefined;
    }

    if (didRestoreScrollRef.current) {
      return undefined;
    }

    const targetScrollTop = pendingScrollTopRef.current ?? 0;
    const currentScrollTop = node.scrollTop ?? 0;

    if (Math.abs(currentScrollTop - targetScrollTop) <= 1) {
      latestScrollTopRef.current = currentScrollTop;
      didRestoreScrollRef.current = true;
      return undefined;
    }

    const previousBehavior = node.style.scrollBehavior;
    node.style.scrollBehavior = "auto";
    node.scrollTop = targetScrollTop;
    node.style.scrollBehavior = previousBehavior;
    latestScrollTopRef.current = node.scrollTop ?? targetScrollTop;
    didRestoreScrollRef.current = true;

    return undefined;
  }, []);

  useEffect(() => {
    const node = scrollContainerRef.current;
    if (!node) {
      return undefined;
    }

    const handleScroll = () => {
      const currentScrollTop = node.scrollTop ?? 0;
      latestScrollTopRef.current = currentScrollTop;
      pendingScrollTopRef.current = currentScrollTop;
    };

    node.addEventListener("scroll", handleScroll, { passive: true });
    const currentScrollTop = node.scrollTop ?? pendingScrollTopRef.current ?? 0;
    latestScrollTopRef.current = currentScrollTop;
    pendingScrollTopRef.current = currentScrollTop;

    return () => {
      node.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    if (didRestoreScrollRef.current) {
      return;
    }

    const nextScrollTop = Number.isFinite(initialScrollTop) ? initialScrollTop : 0;
    pendingScrollTopRef.current = nextScrollTop;
  }, [initialScrollTop]);

  const buildNotificationsSnapshot = useCallback(
    (overrides = {}) => {
      const node = scrollContainerRef.current;
      const currentScrollTop = node?.scrollTop ?? latestScrollTopRef.current ?? 0;
      const snapshot = {
        activeTab,
        scrollTop: currentScrollTop,
        ...overrides,
      };

      latestScrollTopRef.current = snapshot.scrollTop;
      pendingScrollTopRef.current = snapshot.scrollTop;
      return snapshot;
    },
    [activeTab]
  );

  useEffect(() => {
    if (typeof onRememberState !== "function") {
      return;
    }

    onRememberState(buildNotificationsSnapshot());
  }, [activeTab, buildNotificationsSnapshot, onRememberState]);

  useEffect(() => {
    return () => {
      if (didRememberRef.current) {
        return;
      }

      if (typeof onRememberState === "function") {
        onRememberState(buildNotificationsSnapshot());
      }
    };
  }, [buildNotificationsSnapshot, onRememberState]);

  const handleTabChange = (tabId) => {
    if (tabId === activeTab) {
      return;
    }

    setActiveTab(tabId);
    setSelectedPostId(null);
    setSelectedCommentId(null);

    const node = scrollContainerRef.current;
    if (node) {
      const previousBehavior = node.style.scrollBehavior;
      node.style.scrollBehavior = "auto";
      node.scrollTop = 0;
      node.style.scrollBehavior = previousBehavior;
      latestScrollTopRef.current = node.scrollTop ?? 0;
    } else {
      latestScrollTopRef.current = 0;
    }
  };

  const handleNavigate = (section) => {
    const snapshot = buildNotificationsSnapshot();
    didRememberRef.current = true;
    onRememberState?.(snapshot);
    onNavigateSection?.(section);
  };

  const handleAddNews = () => {
    const snapshot = buildNotificationsSnapshot();
    didRememberRef.current = true;
    onRememberState?.(snapshot);
    onRequestAddNews?.({
      originView: "notifications",
      originSection: "Notificaciones",
      stateSnapshot: snapshot,
    });
  };

  const handleLogout = () => {
    didRememberRef.current = true;
    onLogout?.();
  };

  const handleOpenProfile = (event, profile) => {
    event?.stopPropagation?.();
    if (!profile) {
      return;
    }

    const resolvedProfile = getProfileByHandle(profile.handle, profile) ?? profile;
    const snapshot = buildNotificationsSnapshot();
    didRememberRef.current = true;
    onRememberState?.(snapshot);
    onOpenProfile?.(
      {
        id: resolvedProfile.handle ?? resolvedProfile.id ?? resolvedProfile.displayName,
        displayName: resolvedProfile.displayName,
        handle: resolvedProfile.handle,
      },
      {
        originView: "notifications",
        originSection: "Notificaciones",
        stateSnapshot: snapshot,
        originProfileHandle: resolvedProfile.handle,
      }
    );
  };

  const handleAsideSearchSubmit = (query) => {
    const snapshot = buildNotificationsSnapshot();
    didRememberRef.current = true;
    onRememberState?.(snapshot);
    onSubmitGlobalSearch?.(query, {
      originView: "notifications",
      originSection: "Notificaciones",
      stateSnapshot: snapshot,
    });
  };

  const handleOpenNotification = (notification) => {
    if (!notification || notification.type === "comunidades") {
      return;
    }

    const postId = notification.targetPostId ? String(notification.targetPostId) : null;
    if (!postId || !postsById.has(postId)) {
      return;
    }

    setSelectedPostId(postId);
    setSelectedCommentId(notification.targetCommentId ?? null);
  };

  const handleNotificationKeyDown = (event, notification) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleOpenNotification(notification);
    }
  };

  const selectedPost = useMemo(() => {
    if (!selectedPostId) {
      return null;
    }

    return postsById.get(String(selectedPostId)) ?? null;
  }, [postsById, selectedPostId]);

  useEffect(() => {
    if (selectedPost) {
      return undefined;
    }

    const root = scrollContainerRef.current;
    if (!root) {
      return undefined;
    }

    inViewNotificationIdsRef.current = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        const inViewIds = inViewNotificationIdsRef.current;
        const newlyHidden = [];

        entries.forEach((entry) => {
          const id = entry.target.getAttribute("data-notification-id");
          if (!id) return;

          if (entry.isIntersecting) {
            inViewIds.add(id);
            return;
          }

          if (inViewIds.has(id)) {
            inViewIds.delete(id);
            newlyHidden.push(id);
          }
        });

        if (!newlyHidden.length) {
          return;
        }

        setSeenNotificationIds((previous) => {
          const next = new Set(previous);
          let updated = false;
          newlyHidden.forEach((id) => {
            if (!next.has(id)) {
              next.add(id);
              updated = true;
            }
          });
          return updated ? next : previous;
        });
      },
      { root, threshold: 0.6 }
    );

    const nodes = root.querySelectorAll("[data-notification-id]");
    nodes.forEach((node) => observer.observe(node));

    return () => {
      observer.disconnect();
    };
  }, [filteredNotifications, selectedPost]);

  const handleCloseDetail = () => {
    setSelectedPostId(null);
    setSelectedCommentId(null);
  };

  return (
    <div className={`${layoutStyles.page} ${styles.notificationsPage}`}>
      <div className={`${layoutStyles.layout} ${styles.notificationsLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
          activeSection={activeSection}
          isProfileNavActive={isProfileNavActive}
          onNavigate={handleNavigate}
          onAddNews={handleAddNews}
          onLogout={handleLogout}
        />

        <div
          ref={contentRegionRef}
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
            <section className={styles.notificationsMain} aria-label="Notificaciones">
              <div className={styles.notificationsScrollArea} ref={scrollContainerRef}>
                {selectedPost ? (
                  <PostDetailPanel
                    className={styles.notificationsDetailPanel}
                    post={selectedPost}
                    onBack={handleCloseDetail}
                    backButtonAriaLabel="Volver a notificaciones"
                    onOpenProfile={(profile) => handleOpenProfile(null, profile)}
                    visibilityRootRef={contentRegionRef}
                    initialConversationMode="comentarios"
                    initialSelectedCommentId={selectedCommentId}
                  />
                ) : (
                  <>
                    <div className={styles.notificationsSticky}>
                      <div
                        className={styles.notificationsTablist}
                        role="tablist"
                        aria-label="Categorías de notificaciones"
                      >
                        {notificationsTabs.map((tab) => {
                          const isActive = activeTab === tab.id;

                          return (
                            <button
                              key={tab.id}
                              type="button"
                              role="tab"
                              aria-selected={isActive}
                              aria-controls={`notifications-panel-${tab.id}`}
                              className={`${styles.notificationsTabButton} ${
                                isActive ? styles.notificationsTabButtonActive : ""
                              }`.trim()}
                              onClick={() => handleTabChange(tab.id)}
                            >
                              {tab.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className={styles.notificationsBody}>
                      <section
                        id={`notifications-panel-${activeTab}`}
                        role="tabpanel"
                        tabIndex={0}
                        aria-label="Listado de notificaciones"
                      >
                        {filteredNotifications.length > 0 ? (
                          <ul className={styles.notificationsList}>
                            {filteredNotifications.map((notification) => (
                              <li key={notification.id}>
                                <article
                                  className={`${styles.notificationCard} ${
                                    seenNotificationIds.has(String(notification.id))
                                      ? ""
                                      : styles.notificationCardUnseen
                                  }`.trim()}
                                  role={
                                    notification.type === "comunidades"
                                      ? "group"
                                      : "button"
                                  }
                                  tabIndex={
                                    notification.type === "comunidades" ? -1 : 0
                                  }
                                  onClick={() => handleOpenNotification(notification)}
                                  onKeyDown={(event) =>
                                    handleNotificationKeyDown(event, notification)
                                  }
                                  data-notification-id={String(notification.id)}
                                >
                                  <button
                                    type="button"
                                    className={styles.notificationAvatarButton}
                                    onClick={(event) => handleOpenProfile(event, notification)}
                                    aria-label={`Abrir perfil de ${notification.displayName}`}
                                  >
                                    {notification.avatarUrl ? (
                                      <img
                                        src={notification.avatarUrl}
                                        alt=""
                                        className={styles.notificationAvatarImage}
                                      />
                                    ) : (
                                      <span
                                        className={styles.notificationAvatarFallback}
                                        aria-hidden="true"
                                      >
                                        {notification.initials}
                                      </span>
                                    )}
                                  </button>
                                  <div className={styles.notificationContent}>
                                    <div className={styles.notificationHeader}>
                                      <button
                                        type="button"
                                        className={styles.notificationNameButton}
                                        onClick={(event) =>
                                          handleOpenProfile(event, notification)
                                        }
                                      >
                                        <span className={styles.notificationName}>
                                          {notification.displayName}
                                        </span>
                                        <span className={styles.notificationHandle}>
                                          {notification.handle}
                                        </span>
                                      </button>
                                      <span className={styles.notificationTime}>
                                        {notification.time}
                                      </span>
                                    </div>
                                    <p className={styles.notificationSummary}>
                                      {notification.eventText}
                                    </p>
                                    <p className={styles.notificationContext}>
                                      {notification.previewText}
                                    </p>
                                  </div>
                                </article>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className={styles.emptyState}>
                            No hay notificaciones en esta categoría por ahora.
                          </p>
                        )}
                      </section>
                    </div>
                  </>
                )}
              </div>
            </section>
          </div>

          <aside
            ref={asideRef}
            className={`${threeColumnStyles.threeColumnAside} ${styles.asideRail}`.trim()}
            aria-label="Panel de contexto"
          >
            <div
              className={threeColumnStyles.threeColumnAsideInner}
              data-aside-inner
            >
              <AsideSearch className={styles.asideSearch} onSubmit={handleAsideSearchSubmit} />
              <TrendPanel
                title="Tendencias que sigues"
                titleId="notifications-trends-title"
                items={topExploreTrends}
                onAction={() => handleNavigate("Explorar")}
              />
              <FeaturedSourcesPanel
                title="Fuentes que te mantienen al día"
                titleId="notifications-featured-sources"
                items={notificationSources}
                headerActionLabel="Gestionar listas"
                headerActionIcon="fa-solid fa-list-check"
                onHeaderAction={() => handleNavigate("Listas")}
                onItemClick={(profile) => handleOpenProfile(null, profile)}
              />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
