import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import layoutStyles from "../../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./AddNewsToList.module.css";
import { addNewsSearchDataset, addNewsTabs, buildUserDefaultDataset } from "./AddNewsToList.data";
import { LIMITS } from "../../../shared/config/constants";
import { CURRENT_PROFILE_HANDLE, getProfileByHandle } from "../../../shared/data/profiles";
import { NavigationSidebar } from "../../../components/NavigationSidebar";
import { TabsNav } from "../../../components/TabsNav";
import IconButton from "../../../components/IconButton";
import { Post } from "../../../components/Post";
import { PostDetailPanel } from "../../../components/PostDetailPanel";
import AsideSearch from "../../../components/AsideSearch";
import { TrendPanel } from "../../../components/TrendPanel";
import FeaturedSourcesPanel from "../../../components/FeaturedSourcesPanel";

export default function AddNewsToListView({
  activeSection,
  targetList,
  onBack,
  onNavigateSection,
  onLogout,
  onRequestAddNews,
  onSubmitGlobalSearch,
  onOpenProfile,
  trends,
  featuredSources,
}) {
  const [searchValue, setSearchValue] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [activeTab, setActiveTab] = useState("top");
  const [selectedPostId, setSelectedPostId] = useState(null);
  const resultsScrollRef = useRef(null);
  const latestScrollTopRef = useRef(0);

  const defaultDataset = useMemo(() => buildUserDefaultDataset(), []);
  const isSearchMode = submittedQuery.trim().length > 0;
  const datasetByMode = isSearchMode ? addNewsSearchDataset : defaultDataset;

  const activeResultSet = useMemo(() => {
    const dataset = datasetByMode[activeTab] ?? datasetByMode.top;
    const limitedPosts = (dataset.posts ?? []).slice(0, LIMITS.searchResultsMaxPosts);

    return {
      ...dataset,
      posts: limitedPosts,
    };
  }, [activeTab, datasetByMode]);

  const selectedPost = useMemo(() => {
    if (!selectedPostId) return null;

    const activeMatch = (activeResultSet.posts ?? []).find(
      (post) => post.id === selectedPostId
    );
    if (activeMatch) return activeMatch;

    return (
      Object.values(datasetByMode)
        .flatMap((set) => set.posts ?? [])
        .find((post) => post.id === selectedPostId) ?? null
    );
  }, [activeResultSet, datasetByMode, selectedPostId]);

  useEffect(() => {
    setActiveTab("top");
    setSelectedPostId(null);
  }, [submittedQuery]);

  useEffect(() => {
    if (searchValue.trim() === "" && submittedQuery !== "") {
      setSubmittedQuery("");
    }
  }, [searchValue, submittedQuery]);

  useEffect(() => {
    if (selectedPost) {
      return undefined;
    }

    const node = resultsScrollRef.current;
    if (!node) return undefined;

    const handleScroll = () => {
      latestScrollTopRef.current = node.scrollTop;
    };

    node.addEventListener("scroll", handleScroll, { passive: true });
    latestScrollTopRef.current = node.scrollTop ?? 0;

    return () => node.removeEventListener("scroll", handleScroll);
  }, [selectedPost]);

  useLayoutEffect(() => {
    if (selectedPost) return undefined;

    const node = resultsScrollRef.current;
    if (!node) return undefined;

    const targetScrollTop = latestScrollTopRef.current ?? 0;
    const currentScrollTop = node.scrollTop ?? 0;

    if (Math.abs(currentScrollTop - targetScrollTop) <= 1) {
      return undefined;
    }

    const previousBehavior = node.style.scrollBehavior;
    node.style.scrollBehavior = "auto";
    node.scrollTop = targetScrollTop;
    node.style.scrollBehavior = previousBehavior;

    return undefined;
  }, [selectedPost]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmittedQuery(searchValue.trim());
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
  };

  const handleNavigate = (label) => {
    if (label === "Perfil") {
      const currentProfile = getProfileByHandle(CURRENT_PROFILE_HANDLE);
      onOpenProfile?.(currentProfile);
      return;
    }

    onNavigateSection?.(label);
  };

  const handleLogout = () => {
    onLogout?.();
  };

  const handleAddNews = () => {
    const node = resultsScrollRef.current;
    const snapshot = {
      scrollTop: node?.scrollTop ?? latestScrollTopRef.current ?? 0,
      activeTab,
      searchQuery: submittedQuery,
    };
    latestScrollTopRef.current = snapshot.scrollTop;

    onRequestAddNews?.({
      originView: "lists-add-news",
      originSection: "Listas",
      stateSnapshot: snapshot,
      searchQuery: submittedQuery,
    });
  };

  const handleSelectPost = (post) => {
    if (!post) return;

    latestScrollTopRef.current =
      resultsScrollRef.current?.scrollTop ?? latestScrollTopRef.current;
    setSelectedPostId(post.id);
  };

  const handleClosePostDetail = () => {
    setSelectedPostId(null);
  };

  const handleOpenProfile = useCallback(
    (profileData) => {
      if (typeof onOpenProfile !== "function" || !profileData) {
        return;
      }

      onOpenProfile(profileData);
    },
    [onOpenProfile]
  );

  const resultsScrollClassName = [styles.resultsScrollArea];
  if (selectedPost) {
    resultsScrollClassName.push(styles.resultsScrollLocked);
  }

  const listHeadline = targetList?.name
    ? `Añadir a "${targetList.name}"`
    : "Añadir noticia";

  const queryLabel = isSearchMode
    ? `Mostrando resultados para "${submittedQuery}"`
    : "Mostrando publicaciones de tu perfil";

  return (
    <div className={`${layoutStyles.page} ${styles.addNewsPage}`}>
      <div className={`${layoutStyles.layout} ${styles.addNewsLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
          activeSection={activeSection}
          onNavigate={handleNavigate}
          onAddNews={handleAddNews}
          onLogout={handleLogout}
        />

        <div
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
            <section
              className={`${styles.searchResults}`.trim()}
              aria-label="Añadir noticia a una lista"
            >
              <div
                className={resultsScrollClassName.join(" ")}
                ref={resultsScrollRef}
              >
                <div className={styles.resultsSticky}>
                  <form
                    className={styles.searchHeader}
                    onSubmit={handleSubmit}
                  >
                    <IconButton
                      className={styles.backButton}
                      icon="fa-solid fa-arrow-left"
                      label="Volver a la lista"
                      onClick={onBack}
                    />
                    <button
                      type="button"
                      className={styles.filterButton}
                      aria-label="Abrir filtros de búsqueda"
                    >
                      <i className="fa-solid fa-sliders" aria-hidden="true"></i>
                    </button>
                    <label className={styles.searchField}>
                      <i
                        className="fa-solid fa-magnifying-glass"
                        aria-hidden="true"
                      ></i>
                      <input
                        type="search"
                        placeholder="Buscar noticias"
                        aria-label="Buscar noticias"
                        value={searchValue}
                        maxLength={LIMITS.searchMaxLength}
                        onChange={(event) => setSearchValue(event.target.value)}
                      />
                    </label>
                  </form>
                </div>

                <div className={styles.resultsBody}>
                  <header className={styles.resultsHeader}>
                    <div className={styles.resultsHeadline}>
                      <p className={styles.listLabel}>{listHeadline}</p>
                      <h1 className={styles.sectionTitle}>Añadir noticia</h1>
                      <p className={styles.queryLabel}>{queryLabel}</p>
                    </div>

                    <TabsNav
                      ariaLabel="Filtrar resultados"
                      className={styles.resultsNav}
                      tabs={addNewsTabs}
                      activeTab={activeTab}
                      onTabChange={handleTabChange}
                    />
                  </header>

                  {selectedPost ? (
                    <PostDetailPanel
                      post={selectedPost}
                      className={styles.resultsDetail}
                      onBack={handleClosePostDetail}
                      backButtonAriaLabel="Volver al listado"
                      postComponentProps={{ onOpenProfile: handleOpenProfile }}
                    />
                  ) : null}

                  {!selectedPost && activeResultSet.posts.length > 0 ? (
                    <section aria-label="Publicaciones disponibles">
                      <ul className={styles.postsList}>
                        {activeResultSet.posts.map((post) => (
                          <li key={post.id}>
                            <Post
                              post={post}
                              onSelect={handleSelectPost}
                              onOpenProfile={handleOpenProfile}
                            />
                          </li>
                        ))}
                      </ul>
                    </section>
                  ) : null}

                  {!selectedPost && activeResultSet.posts.length === 0 ? (
                    <p className={styles.emptyState}>
                      No hay publicaciones para mostrar todavía.
                    </p>
                  ) : null}
                </div>
              </div>
            </section>
          </div>

          <aside
            className={`${threeColumnStyles.threeColumnAside} ${styles.rightRail}`.trim()}
            aria-label="Búsquedas y tendencias"
          >
            <AsideSearch
              className={styles.asideSearch}
              activeSection={activeSection}
              onSubmit={onSubmitGlobalSearch}
              originView="lists-add-news"
            />
            <TrendPanel
              title="Tendencias del vecindario"
              titleId="add-news-trends"
              items={trends}
              onAction={() => onNavigateSection?.("Explorar")}
            />
            <FeaturedSourcesPanel
              title="Fuentes destacadas"
              titleId="add-news-featured"
              items={featuredSources}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
