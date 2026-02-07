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
import {
  FOROS_FEATURED_SOURCES,
  getForoById,
  getForoOpinionItems,
  getForoNewsItems,
  getForoRules,
  getForosForTab,
} from "./Foros.data";
import { LIMITS } from "../../shared/config/constants";
import { getProfileByHandle } from "../../shared/data/profiles";
import { formatAbsoluteTime, formatNumber } from "../../shared/utils/date";
import ForumDetailView from "./ForumDetail";
import useParallelAsideScroll from "../../shared/utils/useParallelAsideScroll";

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
  initialActiveForumId = null,
  initialSelectedOpinionId = null,
  initialSelectedNewsId = null,
  onSubmitGlobalSearch,
}) {
  const scrollContainerRef = useRef(null);
  const asideRef = useRef(null);
  const latestScrollTopRef = useRef(initialScrollTop ?? 0);
  const pendingScrollTopRef = useRef(initialScrollTop ?? 0);
  const didRestoreScrollRef = useRef(false);
  const didRememberRef = useRef(false);

  useParallelAsideScroll({ asideRef, scrollContainerRef });

  const [activeTab, setActiveTab] = useState(initialActiveTab);
  const [searchValue, setSearchValue] = useState("");
  const [activeForumId, setActiveForumId] = useState(initialActiveForumId);
  const [selectedOpinionId, setSelectedOpinionId] = useState(initialSelectedOpinionId);
  const [selectedNewsId, setSelectedNewsId] = useState(initialSelectedNewsId);
  const [showForumRulesView, setShowForumRulesView] = useState(false);
  const [, setForumContentVersion] = useState(0);

  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const featuredSources = useMemo(() => FOROS_FEATURED_SOURCES, []);
  const forumsForTab = useMemo(() => getForosForTab(activeTab), [activeTab]);
  const filteredForums = useMemo(() => {
    const normalizedQuery = searchValue.trim().toLowerCase();
    if (!normalizedQuery) {
      return forumsForTab;
    }

    return forumsForTab.filter((forum) => {
      const title = forum.title?.toLowerCase() ?? "";
      const description = forum.description?.toLowerCase() ?? "";
      return title.includes(normalizedQuery) || description.includes(normalizedQuery);
    });
  }, [forumsForTab, searchValue]);
  const activeForum = useMemo(() => getForoById(activeForumId), [activeForumId]);
  const activeForumOpinionItems = getForoOpinionItems(activeForumId);
  const activeForumNews = getForoNewsItems(activeForumId);
  const rulesForum = activeForum ?? filteredForums[0] ?? forumsForTab[0] ?? null;
  const rulesForumRules = getForoRules(rulesForum?.id);
  const previewForumRules = rulesForumRules.slice(0, 5);

  useEffect(() => {
    if (activeForumId && !activeForum) {
      setActiveForumId(null);
    }
  }, [activeForum, activeForumId]);


  useEffect(() => {
    const handleForumContentPublished = () => {
      setForumContentVersion((current) => current + 1);
    };

    window.addEventListener("foro-content-published", handleForumContentPublished);
    return () => {
      window.removeEventListener("foro-content-published", handleForumContentPublished);
    };
  }, []);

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
        activeForumId,
        selectedOpinionId,
        selectedNewsId,
        ...overrides,
      };

      latestScrollTopRef.current = currentScrollTop;
      pendingScrollTopRef.current = currentScrollTop;
      onRememberState?.(snapshot);
      return snapshot;
    },
    [activeForumId, activeTab, onRememberState, selectedOpinionId, selectedNewsId]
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
      forumId: activeForumId,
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

  const handleOpenForumDetail = (forumId) => {
    if (!forumId) {
      return;
    }

    setActiveForumId(forumId);
    setSelectedOpinionId(null);
    setSelectedNewsId(null);
    rememberForosState({
      activeForumId: forumId,
      selectedOpinionId: null,
      selectedNewsId: null,
    });
  };

  const handleCloseForumDetail = () => {
    setActiveForumId(null);
    setSelectedOpinionId(null);
    setSelectedNewsId(null);
    setShowForumRulesView(false);
    rememberForosState({
      activeForumId: null,
      selectedOpinionId: null,
      selectedNewsId: null,
    });
  };

  const handleOpenForumRulesView = (forumId = null) => {
    const targetForumId = forumId ?? activeForum?.id;
    if (!targetForumId) {
      return;
    }

    if (targetForumId !== activeForumId) {
      setActiveForumId(targetForumId);
      setSelectedOpinionId(null);
      setSelectedNewsId(null);
      rememberForosState({
        activeForumId: targetForumId,
        selectedOpinionId: null,
        selectedNewsId: null,
      });
    }

    setShowForumRulesView(true);
  };

  const handleCloseForumRulesView = () => {
    setShowForumRulesView(false);
  };

  const handleSelectOpinion = (opinion) => {
    if (!opinion) {
      return;
    }
    setSelectedOpinionId(opinion.id);
    setSelectedNewsId(null);
    rememberForosState({ selectedOpinionId: opinion.id, selectedNewsId: null });
  };

  const handleCloseOpinionDetail = () => {
    setSelectedOpinionId(null);
    rememberForosState({ selectedOpinionId: null });
  };

  const handleSelectNews = (newsItem) => {
    if (!newsItem) {
      return;
    }
    setSelectedNewsId(newsItem.id);
    setSelectedOpinionId(null);
    rememberForosState({ selectedNewsId: newsItem.id, selectedOpinionId: null });
  };

  const handleCloseNewsDetail = () => {
    setSelectedNewsId(null);
    rememberForosState({ selectedNewsId: null });
  };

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
                {showForumRulesView && rulesForum ? (
                    <section className={styles.forumRulesView} aria-label={`Normas de ${rulesForum?.title ?? "Foro"}`}>
                      <header className={styles.forumRulesHeader}>
                        <div className={styles.forumRulesHeaderRow}>
                          <button
                            type="button"
                            className={styles.forumRulesBackButton}
                            onClick={handleCloseForumRulesView}
                            aria-label="Volver al foro"
                          >
                            <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
                          </button>
                          <div className={styles.forumRulesHeaderMeta}>
                            <span className={styles.forumRulesHeaderTitle}>{rulesForum?.title ?? ""}</span>
                          </div>
                        </div>
                      </header>
                      <ol className={styles.forumRulesFullList}>
                        {rulesForumRules.map((rule, index) => (
                          <li key={`${rulesForum.id}-rule-full-${index}`}>{rule}</li>
                        ))}
                      </ol>
                    </section>
                  ) : activeForum ? (
                    <ForumDetailView
                      forum={activeForum}
                      opinionItems={activeForumOpinionItems}
                      newsItems={activeForumNews}
                      onBack={handleCloseForumDetail}
                      onOpenProfile={handleOpenProfile}
                      selectedOpinionId={selectedOpinionId}
                      selectedNewsId={selectedNewsId}
                      onSelectOpinion={handleSelectOpinion}
                      onCloseOpinionDetail={handleCloseOpinionDetail}
                      onSelectNews={handleSelectNews}
                      onCloseNewsDetail={handleCloseNewsDetail}
                      visibilityRootRef={scrollContainerRef}
                    />
                ) : (
                  <>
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
                      {filteredForums.map((forum) => {
                        const avatarMembers = forum.members.slice(0, 5);
                        return (
                        <li key={forum.id} className={styles.forumCard}>
                          <button
                            type="button"
                            className={styles.forumCardButton}
                            onClick={() => handleOpenForumDetail(forum.id)}
                          >
                            <div className={styles.forumBanner}>
                              <img
                                src={forum.bannerUrl}
                                alt={forum.bannerAlt ?? ""}
                                loading="lazy"
                              />
                            </div>
                            <div className={styles.forumHeader}>
                              <div className={styles.forumTitleBlock}>
                                <h3 className={styles.forumTitle}>{forum.title}</h3>
                                <p className={styles.forumMeta}>
                                  {formatNumber(forum.memberCount)} miembros
                                </p>
                              </div>
                            </div>
                            <p className={styles.forumDescription}>{forum.description}</p>
                            <p className={styles.forumAuxMeta}>
                              <span className={styles.forumAuxMetaItem}>
                                <i className="fa-regular fa-calendar" aria-hidden="true"></i>
                                {formatAbsoluteTime(forum.createdAt)}
                              </span>
                              <span className={styles.forumAuxMetaItem}>
                                <i className="fa-solid fa-at" aria-hidden="true"></i>
                                {forum.createdBy?.handle}
                              </span>
                            </p>
                          </button>
                          <div
                            className={styles.memberAvatars}
                            role="group"
                            aria-label={`Miembros destacados: ${avatarMembers
                              .map((member) => member.profile?.displayName)
                              .filter(Boolean)
                              .join(", ")}`}
                          >
                            {avatarMembers.map((member, index) => (
                              <button
                                key={`${forum.id}-${member.handle}`}
                                type="button"
                                className={styles.memberAvatarButton}
                                onClick={() => handleOpenProfile(member.profile)}
                                style={{ "--avatar-index": index }}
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
                              </button>
                            ))}
                          </div>
                        </li>
                        );
                      })}
                    </ul>
                  </>
                )}
              </div>
            </section>
          </div>

          <aside
            ref={asideRef}
            className={`${threeColumnStyles.threeColumnAside} ${styles.rightRail}`.trim()}
            aria-label="Comunidad"
          >
            <div
              className={threeColumnStyles.threeColumnAsideInner}
              data-aside-inner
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
              {rulesForum ? (
                <section className={styles.forumRulesCard} aria-labelledby="foros-rules-title">
                  <div className={styles.forumRulesCardHeader}>
                    <h2 id="foros-rules-title" className={styles.forumRulesCardTitle}>
                      Normas del foro
                    </h2>
                  </div>
                  <ol className={styles.forumRulesList}>
                    {previewForumRules.map((rule, index) => (
                      <li key={`${rulesForum.id}-rule-${index}`}>{rule}</li>
                    ))}
                  </ol>
                  {rulesForumRules.length > 5 ? (
                    <button
                      type="button"
                      className={styles.forumRulesCardAction}
                      onClick={() => handleOpenForumRulesView(rulesForum.id)}
                    >
                      Ver más
                    </button>
                  ) : null}
                </section>
              ) : null}

            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
