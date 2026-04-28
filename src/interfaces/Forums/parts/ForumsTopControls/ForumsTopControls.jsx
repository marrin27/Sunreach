import SecondaryTopicFilterBar from "../../../../components/uiUtils/SecondaryTopicFilterBar/SecondaryTopicFilterBar";
import { useI18n } from "../../../../shared/contexts/I18nContext";
import styles from "./ForumsTopControls.module.css";

export default function ForumsTopControls({
  activeTab,
  activeTopicFilter,
  forosMainTabs,
  forosTopicFilters,
  handleOpenCreateForumModal,
  handleSearchSubmit,
  handleSelectTab,
  searchValue,
  onSelectTopicFilter,
  setSearchValue,
  searchMaxLength,
}) {
  const { t } = useI18n();
  return (
    <div className={styles.stickyRegion}>
      <form className={styles.searchRow} onSubmit={handleSearchSubmit}>
        <button type="button" className={styles.filterButton} aria-label={t("forums.openFilters", {}, "Abrir filtros de foros")}>
          <i className="fa-solid fa-sliders" aria-hidden="true"></i>
        </button>
        <label className={styles.search}>
          <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
          <div className={styles.searchField}>
            <input
              type="search"
              placeholder={t("forums.searchForums", {}, "Buscar foros")}
              aria-label={t("forums.searchForums", {}, "Buscar foros")}
              value={searchValue}
              maxLength={searchMaxLength}
              onChange={(event) => setSearchValue(event.target.value)}
              className={styles.searchInput}
            />
          </div>
        </label>
        <button
          type="button"
          className={styles.createForumButton}
          aria-label={t("forums.createForum", {}, "Crear foro")}
          onClick={handleOpenCreateForumModal}
        >
          <i className="fa-solid fa-plus" aria-hidden="true"></i>
        </button>
      </form>

      <div className={styles.tablist} role="tablist" aria-label={t("forums.sections", {}, "Secciones de foros")}>
        {forosMainTabs.map((tab) => {
          const isActive = tab.id === activeTab;
          const tabLabel = t(tab.labelKey, {}, tab.fallbackLabel ?? tab.label ?? tab.id);
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`${styles.tabButton} ${isActive ? styles.tabButtonActive : ""}`.trim()}
              onClick={() => handleSelectTab(tab.id)}
            >
              {tabLabel}
            </button>
          );
        })}
      </div>

      {activeTab === "suggested" ? (
        <SecondaryTopicFilterBar
          items={forosTopicFilters}
          activeId={activeTopicFilter}
          ariaLabel={t("forums.suggestedTopics", {}, "Temáticas sugeridas")}
          onSelect={onSelectTopicFilter}
        />
      ) : null}
    </div>
  );
}
