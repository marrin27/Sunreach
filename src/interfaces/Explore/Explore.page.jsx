import { useMemo, useRef } from "react";

import styles from "./Explore.module.css";
import sharedStyles from "./shared/ExploreShared.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import FeaturedSourcesPanel from "../../components/aside/FeaturedSourcesPanel";
import { TabsNav } from "../../components/menus/TabsNav";
import {
  communityVoices,
  exploreTabs,
  exploreTimelines,
  exploreVoiceProfiles,
} from "../../features/explore/repositories/exploreRepository";
import { getTrendSinceLabelKey } from "./feature-data/explore.trends";
import { getInitials } from "../../utils/text";
import ExploreSearchBar from "../../components/uiUtils/ExploreSearchBar";
import { CURRENT_PROFILE_HANDLE } from "@/repositories/profile/currentUser";
import { getProfileByHandle } from "../../repositories/profile/selectors";
import { EXPLORE_LIMITS } from "./feature-data/explore.limits";
import { buildSearchResultsPath } from "@/application/navigation/viewPaths";
import useParallelAsideScroll from "../../hooks/useParallelAsideScroll";
import useProfileNavigation from "../../hooks/useProfileNavigation";
import useViewNavigationActions from "../../hooks/useViewNavigationActions";
import { useAppShell } from "@/application/appRouter/shell/context/AppShellContext";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import { useI18n } from "../../contexts/I18nContext";
import useExploreController from "./hooks/useExploreController";
import AppThreeColumnScreen from "../../layout/AppThreeColumnScreen";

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

  useParallelAsideScroll({ asideRef, scrollContainerRef });

  const activeTimeline = useMemo(
    () => exploreTimelines[activeTab] ?? exploreTimelines["for-you"],
    [activeTab]
  );

  const hydratedExploreTabs = useMemo(
    () => exploreTabs.map((tab) => ({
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

    return exploreTabs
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
  }, [activeTab, activeTimeline]);

  const decoratedTimelineEntries = useMemo(
    () => {
      return entriesToDisplay.map((trend, index) => {
        const voiceProfiles = (trend.voices ?? [])
          .map((id) => exploreVoiceProfiles[id])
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
          voiceProfiles,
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
                            const voiceProfiles = trend.voiceProfiles;
                            const hasVoiceProfiles = voiceProfiles.length > 0;
                            const voiceNames = voiceProfiles.map((profile) => profile.name);
                            const voiceGroupProps = voiceProfiles.length
                              ? {
                                  role: "group",
                                  "aria-label": t("explore.trendVoicesLabel", { topic: trend.topic, voices: voiceNames.join(", ") }, `Perfiles que difunden ${trend.topic}: ${voiceNames.join(", ")}`),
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
  );

  const asideContent = (
    <FeaturedSourcesPanel
      title={t("explore.featuredSourcesTitle", {}, "Fuentes destacadas")}
      titleId="explore-featured-sources-title"
      items={communityVoices.map((voice) => ({
        id: voice.id,
        displayName: voice.name,
        handle: voice.handle,
        initials: getInitials(voice.name),
        description: voice.bio,
        avatarColor: voice.accent,
      }))}
      headerActionLabel={t("explore.viewAllRecommendations", {}, "Ver todas las recomendaciones")}
      onItemClick={(item) => {
        const resolvedProfile = getProfileByHandle(item.handle, item);
        handleProfileOpen(resolvedProfile ?? item);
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
