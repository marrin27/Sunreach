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
import styles from "./Foros.module.css";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import AsideSearch from "../../components/AsideSearch";
import { TrendPanel } from "../../components/TrendPanel";
import FeaturedSourcesPanel from "../../components/FeaturedSourcesPanel";
import { exploreTabs, getExploreParaTiTopTrends } from "../../shared/data/explore";
import { FOROS_FEATURED_SOURCES, getForosForTab } from "./Foros.data";
import { LIMITS } from "../../shared/config/constants";
import { getProfileByHandle } from "../../shared/data/profiles";

export default function ForosPage({
  activeSection,
  onNavigateSection,
  onLogout,
  onRequestAddNews,
  onOpenProfile,
  onRememberState,
  isProfileNavActive = false,
  initialScrollTop = 0,
  initialActiveTab = "para-ti",
  onSubmitGlobalSearch,
}) {
  const scrollContainerRef = useRef(null);
  const latestScrollTopRef = useRef(initialScrollTop ?? 0);
  const pendingScrollTopRef = useRef(initialScrollTop ?? 0);
  const didRestoreScrollRef = useRef(false);
  const didRememberRef = useRef(false);

  const [activeTab, setActiveTab] = useState(initialActiveTab);
  const [searchValue, setSearchValue] = useState("");

  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const featuredSources = useMemo(() => FOROS_FEATURED_SOURCES, []);
  const forumsForTab = useMemo(() => getForosForTab(activeTab), [activeTab]);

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

  const rememberForosState = useCallback(
    (overrides = {}) => {
      const node = scrollContainerRef.current;
      const currentScrollTop = node?.scrollTop ?? latestScrollTopRef.current ?? 0;
      const snapshot = {
        scrollTop: currentScrollTop,
        activeTab,
        ...overrides,
      };

      latestScrollTopRef.current = currentScrollTop;
      pendingScrollTopRef.current = currentScrollTop;
      onRememberState?.(snapshot);
      return snapshot;
    },
    [activeTab, onRememberState]
  );

  useEffect(() => {
    return () => {
      if (didRememberRef.current) {
        return;
      }

      rememberForosState();
    };
  }, [rememberForosState]);

  const handleNavigate = (section) => {
    rememberForosState();
    didRememberRef.current = true;
    onNavigateSection?.(section);
  };

  const handleAddNews = () => {
    const snapshot = rememberForosState();
    didRememberRef.current = true;
    onRequestAddNews?.({
      originView: "foros",
      originSection: "Foros",
      stateSnapshot: snapshot,
    });
  };

  const handleLogout = () => {
    didRememberRef.current = true;
    onLogout?.();
  };

  const handleAsideSearchSubmit = (query) => {
    const snapshot = rememberForosState();
    didRememberRef.current = true;
    onSubmitGlobalSearch?.(query, {
      originView: "foros",
      originSection: "Foros",
      stateSnapshot: snapshot,
    });
  };

  const handleOpenProfile = useCallback(
    (profile) => {
      if (!profile) {
        return;
      }

      const resolvedProfile = getProfileByHandle(profile.handle, profile) ?? profile;
      const snapshot = rememberForosState();
      didRememberRef.current = true;
      onOpenProfile?.(
        {
          id: resolvedProfile.id ?? resolvedProfile.handle ?? profile.id,
          displayName: resolvedProfile.displayName,
          handle: resolvedProfile.handle,
        },
        {
          originSection: "Foros",
          originView: "foros",
          stateSnapshot: snapshot,
        }
      );
    },
    [onOpenProfile, rememberForosState]
  );

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    rememberForosState({ activeTab: tabId });
  };

  return (
    <div className={`${layoutStyles.page} ${styles.forosPage}`}>
      <div className={`${layoutStyles.layout} ${styles.forosLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
          activeSection={activeSection}
          isProfileNavActive={isProfileNavActive}
          onNavigate={handleNavigate}
          onAddNews={handleAddNews}
          onLogout={handleLogout}
        />

        <div
          ref={scrollContainerRef}
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
            <section className={styles.forosFeed} aria-label="Foros">
              <div className={styles.scrollArea}>
                <div className={styles.stickyRegion}>
                  <form className={styles.searchRow} onSubmit={(event) => event.preventDefault()}>
                    <button
                      type="button"
                      className={styles.filterButton}
                      aria-label="Abrir filtros de foros"
                    >
                      <i className="fa-solid fa-sliders" aria-hidden="true"></i>
                    </button>
                    <label className={styles.search}>
                      <i
                        className="fa-solid fa-magnifying-glass"
                        aria-hidden="true"
                      ></i>
                      <div className={styles.searchField}>
                        <input
                          type="search"
                          placeholder="Buscar foros"
                          aria-label="Buscar foros"
                          value={searchValue}
                          maxLength={LIMITS.searchMaxLength}
                          onChange={(event) => setSearchValue(event.target.value)}
                          className={styles.searchInput}
                        />
                      </div>
                    </label>
                  </form>

                  <div
                    className={styles.tablist}
                    role="tablist"
                    aria-label="Secciones de foros"
                  >
                    {exploreTabs.map((tab) => {
                      const isActive = tab.id === activeTab;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          className={`${styles.tabButton} ${
                            isActive ? styles.tabButtonActive : ""
                          }`.trim()}
                          onClick={() => handleSelectTab(tab.id)}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <ul className={styles.forumList}>
                  {forumsForTab.map((forum) => (
                    <li key={forum.id} className={styles.forumCard}>
                      <div className={styles.forumBanner}>
                        <img
                          src={forum.bannerUrl}
                          alt={forum.bannerAlt ?? ""}
                          loading="lazy"
                        />
                      </div>
                      <div className={styles.forumHeader}>
                        <img
                          className={styles.forumAvatar}
                          src={forum.photoUrl}
                          alt={forum.photoAlt ?? ""}
                          loading="lazy"
                        />
                        <div className={styles.forumTitleBlock}>
                          <h3 className={styles.forumTitle}>{forum.title}</h3>
                          <p className={styles.forumMeta}>
                            {forum.createdBy?.displayName}
                            {" · "}
                            {forum.memberCount.toLocaleString("es-ES")} miembros
                            {" · "}
                            {forum.discussionCount} debates
                          </p>
                        </div>
                      </div>
                      <p className={styles.forumDescription}>{forum.description}</p>
                      <div className={styles.memberList}>
                        {forum.members.map((member) => (
                          <button
                            key={`${forum.id}-${member.handle}`}
                            type="button"
                            className={styles.memberButton}
                            onClick={() => handleOpenProfile(member.profile)}
                          >
                            {member.profile?.avatarUrl ? (
                              <img
                                className={styles.memberAvatar}
                                src={member.profile.avatarUrl}
                                alt={member.profile.displayName}
                                loading="lazy"
                              />
                            ) : (
                              <span className={styles.memberAvatar} aria-hidden="true" />
                            )}
                            <span className={styles.memberInfo}>
                              <span className={styles.memberName}>
                                {member.profile?.displayName}
                              </span>
                              <span className={styles.memberRole}>{member.role}</span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>

          <aside
            className={`${threeColumnStyles.threeColumnAside} ${styles.rightRail}`.trim()}
            aria-label="Comunidad"
          >
            <AsideSearch onSubmit={handleAsideSearchSubmit} />
            <TrendPanel title="Tendencias" items={topExploreTrends} />
            <FeaturedSourcesPanel
              title="Fuentes destacadas"
              titleId="foros-featured-sources-title"
              items={featuredSources}
              headerActionLabel="Ver todas las recomendaciones"
              onItemClick={(item) => handleOpenProfile(item)}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
