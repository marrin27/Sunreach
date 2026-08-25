import { useEffect, useMemo, useRef, useState } from "react";

import styles from "./Explore.module.css";
import sharedStyles from "./shared/ExploreShared.module.css";
import { NavigationSidebar } from "@/components/menus/NavigationSidebar";
import ExploreAside from "./parts/ExploreAside/ExploreAside";import { TabsNav } from "@/components/menus/TabsNav";
import {
  communityVoices as INITIAL_COMMUNITY_VOICES,
  exploreTimelines as INITIAL_EXPLORE_TIMELINES,
  listCommunityVoices,
  listExploreTimelines,
} from "@/features/explore/repositories/explore.repository";
import { getTrendSinceLabelKey } from "./feature-data/explore.trends";
import { EXPLORE_TABS } from "./feature-data/explore.tabs";
import { getInitials } from "@/utils/text";
import ExploreSearchBar from "@/components/bars/ExploreSearchBar";
import { getUserByHandle } from "@/features/user/repositories/selectors";
import { EXPLORE_LIMITS } from "./feature-data/explore.limits";
import { buildSearchResultsPath } from "@/application/routing/viewPaths";
import useParallelAsideScroll from "@/hooks/useParallelAsideScroll";
import useProfileNavigation from "@/hooks/useProfileNavigation";
import useViewNavigationActions from "@/hooks/useViewNavigationActions";
import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import { useI18n } from "@/i18n/I18nContext";
import useExploreController from "./hooks/useExploreController";
import AppThreeColumnScreen from "@/layout/AppThreeColumnScreen";

/**
 * ExplorePage component.
 *
 * Renders the Explore interface with tabs for different content sections, search functionality,
 * community voices, and trend details. Handles navigation between sections and search results.
 *
 * @param {Object} props - Component props.
 * @param {Function} [props.onOpenTrend] - Callback to open a trend.
 * @returns {import("react").ReactElement} The ExplorePage component.
 */
export default function ExplorePage({
  onOpenTrend,
}) {
  const { t } = useI18n();
  const viewStateScope = useViewStateScope();
  const resolvedInitialActiveTab =
    viewStateScope?.initialActiveTab ?? "for-you";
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
    onSubmitGlobalSearch,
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
    setSearchInputValue,
    handleSearchSubmit,
    handleSearchFocus,
    handleSearchBlur,
    handleSearchKeyDown,
    handleSuggestionClick,
    handleSelectTab,
    rememberExploreState,
    didRememberRef,
  } = controller;

  const [communityVoices, setCommunityVoices] = useState(INITIAL_COMMUNITY_VOICES);
  const [exploreTimelines, setExploreTimelines] = useState(INITIAL_EXPLORE_TIMELINES);

  useEffect(() => {
    let isActive = true;

    async function loadExploreData() {
      const [nextTimelines, nextVoices] = await Promise.all([
        listExploreTimelines(),
        listCommunityVoices(),
      ]);

      if (!isActive) {
        return;
      }

      setExploreTimelines(nextTimelines);
      setCommunityVoices(nextVoices);
    }

    loadExploreData();

    return () => {
      isActive = false;
    };
  }, []);

  useParallelAsideScroll({ asideRef, scrollContainerRef });

  const activeTimeline = useMemo(
    () => exploreTimelines[activeTab] ?? exploreTimelines["for-you"],
    [activeTab,exploreTimelines]
  );
  const hydratedExploreTabs = useMemo(
    () => EXPLORE_TABS.map((tab) => ({
      ...tab,
      label: t(tab.labelKey, {}, tab.id),
    })),
    [t]
  );

  const entriesToDisplay = useMemo(() => {
    const baseEntries = activeTimeline?.entries ?? [];
    const cappedEntries = baseEntries.slice(0, EXPLORE_LIMITS.trendItemsMax);
    if (cappedEntries.length > 0) {
      return cappedEntries;
    }

    if (activeTab !== "for-you") {
      return [];
    }

    return EXPLORE_TABS
      .filter((tab) => tab.id !== "for-you")
      .map((tab) => {
        const [topEntry] = exploreTimelines[tab.id]?.entries ?? [];
        if (!topEntry) {
          return null;
        }

        return {
          ...topEntry,
          id: `for-you-fallback-${tab.id}-${topEntry.id}`,
          originalTrendId: topEntry.id,
        };
      })
      .filter(Boolean)
      .slice(0, EXPLORE_LIMITS.trendItemsMax);
  }, [activeTab, activeTimeline, exploreTimelines]);

  const decoratedTimelineEntries = useMemo(
    () => {
      return entriesToDisplay.map((trend, index) => {
        const voiceUsers = (trend.voices ?? [])
          .map((handle) => getUserByHandle(handle))
          .filter(Boolean);
        const firstSeenLabelKey = getTrendSinceLabelKey(trend, index);
        const firstSeenLabel = t(firstSeenLabelKey, {}, "");
        const shouldIncludeSinceLabel = activeTab !== "for-you";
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
          voiceUsers,
          firstSeenLabel,
          activityLabel,
          detailTrendId: trend.originalTrendId ?? trend.id,
        };
      });
    },
    [entriesToDisplay, activeTab, t]
  );

  const handleProfileOpen = useProfileNavigation({
    onOpenProfile,
    rememberState: rememberExploreState,
    originView: "explore",
    originSection: "Explore",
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
    originSection: "Explore",
    markRememberOnLogout: false,
    getAddNewsPayload: () => ({
      ...(isSearchActive ? { searchQuery: submittedQuery } : {}),
    }),
  });

  const handleNavigate = handleBaseNavigate

  if (isSearchActive) {
    const searchTerm = submittedQuery || searchInputValue || "";
    if (typeof window !== "undefined") {
      window.location.assign(buildSearchResultsPath(searchTerm));
    }
    return null;
  }

  const mainContent = (
    <section className={sharedStyles.exploreFeed} aria-label={t("explore.mainFeedLabel", {}, "Descubrimiento")}>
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
                    filterAriaLabel={t("aria.openExploreFilters", {}, "Abrir filtros de exploración")}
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
                    ariaLabel={t("explore.sectionsAria", {}, "Secciones de exploración")}
                    variant="menu-line"
                    tabs={hydratedExploreTabs}
                    activeTab={activeTab}
                    onTabChange={(tabId) => handleSelectTab(tabId)}
                  />
        </div>

        <div className={styles.timeline}>
          <div className={styles.mainColumn}>
            <section className={styles.trendSection} aria-label={t("explore.trendsSectionLabel", {}, "Temas destacados")}>
              <ul className={styles.trendList}>
                          {decoratedTimelineEntries.map((trend) => {
                            const voiceUsers = trend.voiceUsers;
                            const hasVoiceUsers = voiceUsers.length > 0;
                            const voiceNames = voiceUsers.map((profile) => profile.displayName);
                            const voiceGroupProps = voiceUsers.length
                              ? {
                                  role: "group",
                                  "aria-label": t("explore.trendVoicesLabel", { topic: trend.topic, voices: voiceNames.join(", ") }, `Perfiles que difunden ${trend.topic}: ${voiceNames.join(", ")}`),
                                }
                              : { "aria-hidden": true };

                            const trendItemClasses = [styles.trendItem];
                            const activityClasses = [styles.trendActivity];

                            if (hasVoiceUsers) {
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
                                    {(hasVoiceUsers || trend.activityLabel) && (
                                      <div className={styles.trendFooter}>
                                        {hasVoiceUsers && (
                                          <div className={styles.trendAvatars} {...voiceGroupProps}>
                                            {voiceUsers.map((profile, index) => (
                                              <span
                                                key={`${trend.id}-${profile.displayName}-${index}`}
                                                className={styles.trendAvatar}
                                                style={{
                                                  "--trend-avatar-color": "var(--color-brand-primary)",
                                                }}
                                                aria-hidden="true"
                                                title={profile.bio ? `${profile.displayName} · ${profile.bio}` : profile.displayName}

                                              >
                                                {getInitials(profile.displayName)}
                                              </span>
                                            ))}
                                          </div>
                                        )}
                                        {trend.activityLabel ? (
                                          <div className={activityClasses.join(" ")}>
                                            {hasVoiceUsers ? (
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
                {t("explore.showMore", {}, "Show more")}
              </button>
            </section>
          </div>
        </div>
      </div>
    </section>
  );

 const asideContent = (
   <ExploreAside
     communityVoices={communityVoices}
     onAsideSearchSubmit={onSubmitGlobalSearch}
     onOpenProfile={(item) => {
       const resolvedUser = getUserByHandle(item.handle, item);
       handleProfileOpen(resolvedUser ?? item);
     }}
   />
  );

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavigate,
        onAddNews: handleAddNews,
        onLogout: handleLogout,
      }}
    >
      <AppThreeColumnScreen
        sidebar={<NavigationSidebar />}
        main={mainContent}
        aside={asideContent}
        scrollContainerRef={scrollContainerRef}
        asideRef={asideRef}
        pageClassName={sharedStyles.explorePage}
        layoutClassName={sharedStyles.exploreLayout}
        contentClassName={sharedStyles.contentArea}
        asideClassName={sharedStyles.rightRail}
      />
    </SidebarActionsProvider>
  );
}
