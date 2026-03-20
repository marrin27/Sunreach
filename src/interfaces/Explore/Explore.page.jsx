import { useMemo, useRef } from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Explore.module.css";
import sharedStyles from "./shared/ExploreShared.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import FeaturedSourcesPanel from "../../components/aside/FeaturedSourcesPanel";
import { TabsNav } from "../../components/menus/TabsNav";
import SearchResultsView from "./SearchResults";
import {
  communityVoices,
  exploreTabs,
  exploreTimelines,
  exploreVoiceProfiles,
} from "./feature-data";
import { getInitials, getTrendSinceLabel } from "../../shared/utils/trends";
import ExploreSearchBar from "../../components/search/ExploreSearchBar";
import {
  CURRENT_PROFILE_HANDLE,
  getProfileByHandle,
} from "../../shared/repositories/profileRepository";
import { LIMITS } from "../../shared/config/constants";
import useParallelAsideScroll from "../../shared/utils/useParallelAsideScroll";
import useProfileNavigation from "../../shared/hooks/useProfileNavigation";
import useViewNavigationActions from "../../shared/hooks/useViewNavigationActions";
import { useAppShell } from "../../shared/contexts/AppShellContext";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import {
  useViewStateScope,
  ViewStateScopeProvider,
} from "../../shared/contexts/ViewStateScopeContext";
import { ExploreSearchProvider } from "../../shared/contexts/ExploreSearchContext";
import useExploreController from "./Explore.logic";

export default function ExplorePage({
  onOpenTrend,
}) {
  const viewStateScope = useViewStateScope();
  const resolvedInitialActiveTab =
    viewStateScope?.initialActiveTab ?? "para-ti";
  const resolvedInitialScrollTop =
    viewStateScope?.initialScrollTop ?? 0;
  const resolvedInitialSearchState =
    viewStateScope?.initialSearchState ?? null;
  const resolvedRememberState =
    viewStateScope?.onRememberState;
  const resolvedRememberSearchState =
    viewStateScope?.onRememberSearchState;
  const {
    activeSection,
    onNavigateSection,
    onLogout,
    onRequestAddNews,
    onOpenProfile,
    pendingSearchQuery,
    pendingSearchInput,
    onPendingSearchHandled,
    onPendingSearchInputHandled,
    onExitExploreSearch,
  } = useAppShell();

  const scrollContainerRef = useRef(null);
  const asideRef = useRef(null);
  const controller = useExploreController({
    activeSection,
    initialActiveTab: resolvedInitialActiveTab,
    initialScrollTop: resolvedInitialScrollTop,
    initialSearchState: resolvedInitialSearchState,
    onRememberState: resolvedRememberState,
    onRememberSearchState: resolvedRememberSearchState,
    pendingSearchQuery,
    pendingSearchInput,
    onPendingSearchHandled,
    onPendingSearchInputHandled,
    onExitExploreSearch,
    scrollContainerRef,
  });

  const {
    activeTab,
    isSearchActive,
    searchInputValue,
    submittedQuery,
    isSearchFocused,
    highlightedSuggestionIndex,
    suggestionEntries,
    limitSearchMaxLength,
    initialSearchState,
    onRememberSearchState,
    setSearchInputValue,
    handleSearchSubmit,
    handleSearchFocus,
    handleSearchBlur,
    handleSearchKeyDown,
    handleSuggestionClick,
    handleSelectTab,
    handleCloseSearch,
    rememberExploreState,
    didRememberRef,
  } = controller;

  useParallelAsideScroll({ asideRef, scrollContainerRef });

  const activeTimeline = useMemo(
    () => exploreTimelines[activeTab] ?? exploreTimelines["para-ti"],
    [activeTab]
  );

  const entriesToDisplay = useMemo(() => {
    const baseEntries = activeTimeline?.entries ?? [];
    const cappedEntries = baseEntries.slice(0, LIMITS.trendItemsMax);
    if (cappedEntries.length > 0) {
      return cappedEntries;
    }

    if (activeTab !== "para-ti") {
      return [];
    }

    return exploreTabs
      .filter((tab) => tab.id !== "para-ti")
      .map((tab) => {
        const [topEntry] = exploreTimelines[tab.id]?.entries ?? [];
        if (!topEntry) {
          return null;
        }

        return {
          ...topEntry,
          id: `para-ti-fallback-${tab.id}-${topEntry.id}`,
          originalTrendId: topEntry.id,
        };
      })
      .filter(Boolean)
      .slice(0, LIMITS.trendItemsMax);
  }, [activeTab, activeTimeline]);

  const decoratedTimelineEntries = useMemo(
    () => {
      return entriesToDisplay.map((trend, index) => {
        const voiceProfiles = (trend.voices ?? [])
          .map((id) => exploreVoiceProfiles[id])
          .filter(Boolean);
        const firstSeenLabel = getTrendSinceLabel(trend, index);
        const shouldIncludeSinceLabel = activeTab !== "para-ti";
        const activityLabelParts = [];
        if (shouldIncludeSinceLabel && firstSeenLabel) {
          activityLabelParts.push(firstSeenLabel);
        }
        if (trend.activity) {
          activityLabelParts.push(trend.activity);
        }
        const activityLabel = activityLabelParts.join(" · ");

        return {
          ...trend,
          voiceProfiles,
          firstSeenLabel,
          activityLabel,
          detailTrendId: trend.originalTrendId ?? trend.id,
        };
      });
    },
    [entriesToDisplay, activeTab]
  );

  const handleProfileOpen = useProfileNavigation({
    onOpenProfile,
    rememberState: rememberExploreState,
    originView: "explore",
    originSection: "Explorar",
    markRememberedRef: didRememberRef,
  });

  const {
    handleNavigate: handleBaseNavigate,
    handleAddNews,
    handleLogout,
  } = useViewNavigationActions({
    rememberState: rememberExploreState,
    didRememberRef,
    onNavigateSection,
    onRequestAddNews,
    onLogout,
    originView: "explore",
    originSection: "Explorar",
    markRememberOnLogout: false,
    getAddNewsPayload: () => ({
      ...(isSearchActive ? { searchQuery: submittedQuery } : {}),
    }),
  });

  const handleNavigate = (label) => {
    if (label === "Perfil") {
      const currentProfile = getProfileByHandle(CURRENT_PROFILE_HANDLE);
      handleProfileOpen(currentProfile ?? {
        handle: CURRENT_PROFILE_HANDLE,
        displayName: "Redacción 24/7",
        initials: "TU",
      });
      return;
    }

    handleBaseNavigate(label);
  };

  if (isSearchActive) {
    return (
      <ExploreSearchProvider
        value={{
          searchValue: searchInputValue,
          submittedQuery,
          onSearchValueChange: setSearchInputValue,
          onSubmitSearch: handleSearchSubmit,
          onBack: handleCloseSearch,
        }}
      >
        <ViewStateScopeProvider
          value={{
            initialActiveTab: initialSearchState?.activeTab,
            initialScrollTop: initialSearchState?.scrollTop,
            initialSelectedPostId: initialSearchState?.selectedPostId,
            initialSearchQuery: initialSearchState?.searchQuery,
            onRememberState: onRememberSearchState,
          }}
        >
          <SearchResultsView />
        </ViewStateScopeProvider>
      </ExploreSearchProvider>
    );
  }

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavigate,
        onAddNews: handleAddNews,
        onLogout: handleLogout,
      }}
    >
      <div className={`${layoutStyles.page} ${sharedStyles.explorePage}`}>
      <div className={`${layoutStyles.layout} ${sharedStyles.exploreLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
        />

        <div
          ref={scrollContainerRef}
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${sharedStyles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
            <section className={sharedStyles.exploreFeed} aria-label="Descubrimiento">
              <div className={styles.scrollArea}>
                <div className={styles.stickyRegion}>
                  <ExploreSearchBar
                    mode="explore"
                    value={searchInputValue}
                    onValueChange={setSearchInputValue}
                    onSubmit={handleSearchSubmit}
                    onKeyDown={handleSearchKeyDown}
                    onFocus={handleSearchFocus}
                    onBlur={handleSearchBlur}
                    isFocused={isSearchFocused}
                    suggestions={suggestionEntries}
                    highlightedSuggestionIndex={highlightedSuggestionIndex}
                    onSuggestionClick={handleSuggestionClick}
                    maxLength={limitSearchMaxLength}
                    filterAriaLabel="Abrir filtros de exploración"
                    classNames={{
                      searchRow: sharedStyles.searchRow,
                      filterButton: sharedStyles.filterButton,
                      search: sharedStyles.search,
                      searchField: sharedStyles.searchField,
                      searchInput: sharedStyles.searchInput,
                      searchInputCommandMode: sharedStyles.searchInputCommandMode,
                      searchValueOverlay: sharedStyles.searchValueOverlay,
                      searchCommandToken: sharedStyles.searchCommandToken,
                      searchSuggestions: styles.searchSuggestions,
                      suggestionItem: styles.suggestionItem,
                      suggestionItemActive: styles.suggestionItemActive,
                      suggestionAvatar: styles.suggestionAvatar,
                      suggestionContent: styles.suggestionContent,
                      suggestionTitle: styles.suggestionTitle,
                      suggestionSubtitle: styles.suggestionSubtitle,
                      suggestionMeta: styles.suggestionMeta,
                    }}
                  />

                  <TabsNav
                    ariaLabel="Secciones de exploración"
                    variant="menu-line"
                    tabs={exploreTabs}
                    activeTab={activeTab}
                    onTabChange={(tabId) => handleSelectTab(tabId)}
                  />
                </div>

                <div className={styles.timeline}>
                  <div className={styles.mainColumn}>
                    <section className={styles.trendSection} aria-label="Temas destacados">
                      <ul className={styles.trendList}>
                          {decoratedTimelineEntries.map((trend) => {
                            const voiceProfiles = trend.voiceProfiles;
                            const hasVoiceProfiles = voiceProfiles.length > 0;
                            const voiceNames = voiceProfiles.map((profile) => profile.name);
                            const voiceGroupProps = voiceProfiles.length
                              ? {
                                  role: "group",
                                  "aria-label": `Perfiles que difunden ${trend.topic}: ${voiceNames.join(", ")}`,
                                }
                              : { "aria-hidden": true };

                            const trendItemClasses = [styles.trendItem];
                            const activityClasses = [styles.trendActivity];

                            if (hasVoiceProfiles) {
                              activityClasses.push(styles.trendActivityWithSpacing);
                            }

                            if (trend.media) {
                              trendItemClasses.push(styles.trendItemWithMedia);
                            }

                            return (
                              <li key={trend.id}>
                                <button
                                  type="button"
                                  className={`${trendItemClasses.join(" ")} ${styles.trendItemButton}`.trim()}
                                  onClick={() => {
                                    const targetTrendId = trend.detailTrendId ?? trend.id;
                                    const stateSnapshot = rememberExploreState();
                                    onOpenTrend?.(targetTrendId, stateSnapshot);
                                  }}
                                >
                                  <div className={styles.trendText}>
                                    <span className={styles.trendTopic}>{trend.topic}</span>
                                    <p className={styles.trendDescription}>{trend.description}</p>
                                    {(hasVoiceProfiles || trend.activityLabel) && (
                                      <div className={styles.trendFooter}>
                                        {hasVoiceProfiles && (
                                          <div className={styles.trendAvatars} {...voiceGroupProps}>
                                            {voiceProfiles.map((profile, index) => (
                                              <span
                                                key={`${trend.id}-${profile.name}-${index}`}
                                                className={styles.trendAvatar}
                                                style={{
                                                  "--trend-avatar-accent":
                                                    profile.accent ??
                                                    "linear-gradient(135deg, #2563eb, #2563eb)",
                                                }}
                                                aria-hidden="true"
                                                title={`${profile.name} · ${profile.role}`}
                                              >
                                                {getInitials(profile.name)}
                                              </span>
                                            ))}
                                          </div>
                                        )}
                                        {trend.activityLabel ? (
                                          <div className={activityClasses.join(" ")}>
                                            {hasVoiceProfiles ? (
                                              <span className={styles.trendBullet} aria-hidden="true">
                                                &middot;
                                              </span>
                                            ) : null}
                                            <span className={styles.trendActivityText}>
                                              {trend.activityLabel}
                                            </span>
                                          </div>
                                        ) : null}
                                      </div>
                                    )}
                                  </div>
                                  {trend.media && (
                                    <figure className={styles.trendMedia}>
                                      <img
                                        src={trend.media}
                                        alt={trend.mediaAlt ?? ""}
                                        loading="lazy"
                                      />
                                    </figure>
                                  )}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                        <button type="button" className={styles.showMore}>
                          Mostrar más
                        </button>
                    </section>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <aside
            ref={asideRef}
            className={`${threeColumnStyles.threeColumnAside} ${sharedStyles.rightRail}`.trim()}
            aria-label="foro"
          >
            <div
              className={threeColumnStyles.threeColumnAsideInner}
              data-aside-inner
            >
              <FeaturedSourcesPanel
                title="Fuentes destacadas"
                titleId="explore-featured-sources-title"
                items={communityVoices.map((voice) => ({
                  id: voice.id,
                  displayName: voice.name,
                  handle: voice.handle,
                  initials: getInitials(voice.name),
                  description: voice.bio,
                  avatarColor: voice.accent,
                }))}
                headerActionLabel="Ver todas las recomendaciones"
                onItemClick={(item) => {
                  const resolvedProfile = getProfileByHandle(item.handle, item);
                  handleProfileOpen(resolvedProfile ?? item);
                }}
              />
            </div>
          </aside>
        </div>
      </div>
      </div>
    </SidebarActionsProvider>
  );
}
