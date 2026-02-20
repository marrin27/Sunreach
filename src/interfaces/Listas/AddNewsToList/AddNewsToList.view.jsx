import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import styles from "./AddNewsToList.module.css";
import { addNewsSearchDataset, addNewsTabs, buildUserDefaultDataset } from "./AddNewsToList.data";
import { LIMITS } from "../../../shared/config/constants";
import { TabsNav } from "../../../components/TabsNav";
import IconButton from "../../../components/IconButton";
import FeedItemList from "../../../components/FeedItemList/FeedItemList";
import { FEED_ITEM_TYPE } from "../../../components/feeds";
import { useAddNewsToListContext } from "../../../shared/contexts/AddNewsToListContext";

/**
 * Vista de "Añadir noticias a una lista".
 * Esta versión está adaptada para integrarse correctamente en Listas.page.jsx,
 * usando su propio scroll-container interno pero sin interferir con el scroll
 * principal del layout de tres columnas.
 */
export default function AddNewsToListView({
  targetList,
}) {
  const {
    onBack,
    onSelectPost,
    onOpenDiscussion,
    onEditPost,
  } = useAddNewsToListContext();
  const [searchValue, setSearchValue] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [activeTab, setActiveTab] = useState("top");

  const resultsScrollRef = useRef(null);

  const defaultDataset = useMemo(() => buildUserDefaultDataset(), []);
  const isSearchMode = submittedQuery.trim().length > 0;
  const datasetByMode = isSearchMode ? addNewsSearchDataset : defaultDataset;

  const activeResultSet = useMemo(() => {
    const dataset = datasetByMode[activeTab] ?? datasetByMode.top;
    const limitedPosts = (dataset.posts ?? []).slice(0, LIMITS.searchResultsMaxPosts);
    return { ...dataset, posts: limitedPosts };
  }, [activeTab, datasetByMode]);

  // Reset pestaña al hacer nueva búsqueda
  useEffect(() => {
    setActiveTab("top");
    const node = resultsScrollRef.current;
    if (node) node.scrollTop = 0;
  }, [submittedQuery]);

  // Borrar query cuando borras el campo
  useEffect(() => {
    if (searchValue.trim() === "" && submittedQuery !== "") {
      setSubmittedQuery("");
    }
  }, [searchValue, submittedQuery]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmittedQuery(searchValue.trim());
  };


  const scrollClasses = [styles.resultsScrollArea].join(" ");

  const listHeadline = targetList?.name
    ? `Añadir a "${targetList.name}"`
    : "Añadir a la lista";

  const queryLabel = isSearchMode
    ? `Mostrando resultados para "${submittedQuery}"`
    : "Mostrando publicaciones de tu perfil";

  return (
    <section className={styles.searchResults} aria-label="Añadir noticias a una lista">
      <div className={scrollClasses} ref={resultsScrollRef}>
        
        {/* HEADER FIJO */}
        <div className={styles.resultsSticky}>
          <form
            className={`${styles.searchRow} ${styles.searchHeader}`.trim()}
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
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
              <input
                type="search"
                placeholder="Buscar noticias"
                aria-label="Buscar noticias"
                value={searchValue}
                maxLength={LIMITS.searchMaxLength}
                onChange={(e) => setSearchValue(e.target.value)}
              />
            </label>
          </form>
        </div>

        {/* CUERPO */}
        <div className={styles.resultsBody}>
          <header className={styles.resultsHeader}>
            <div className={styles.resultsHeadline}>
              <h1 className={styles.sectionTitle}>{listHeadline}</h1>
              <p className={styles.queryLabel}>{queryLabel}</p>
            </div>

            <TabsNav
              ariaLabel="Filtrar resultados"
              className={styles.resultsNav}
              tabs={addNewsTabs}
              activeTab={activeTab}
              onTabChange={setActiveTab}
            />
          </header>

          {/* LISTADO DE POSTS */}
          {activeResultSet.posts.length > 0 ? (
            <section aria-label="Publicaciones disponibles">
              <FeedItemList
                type={FEED_ITEM_TYPE.post}
                items={activeResultSet.posts}
                showEmptyState={false}
                onSelect={onSelectPost}
                onOpenDiscussion={onOpenDiscussion}
                onEditPost={onEditPost}
              />
            </section>
          ) : (
            <p className={styles.emptyState}>No hay publicaciones para mostrar todavía.</p>
          )}
        </div>
      </div>
    </section>
  );
}
