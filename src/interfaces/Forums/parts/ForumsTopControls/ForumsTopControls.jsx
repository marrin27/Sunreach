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
  setActiveTopicFilter,
  setSearchValue,
  searchMaxLength,
}) {
  return (
    <div className={styles.stickyRegion}>
      <form className={styles.searchRow} onSubmit={handleSearchSubmit}>
        <button type="button" className={styles.filterButton} aria-label="Abrir filtros de foros">
          <i className="fa-solid fa-sliders" aria-hidden="true"></i>
        </button>
        <label className={styles.search}>
          <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
          <div className={styles.searchField}>
            <input
              type="search"
              placeholder="Buscar foros"
              aria-label="Buscar foros"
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
          aria-label="Crear foro"
          onClick={handleOpenCreateForumModal}
        >
          <i className="fa-solid fa-plus" aria-hidden="true"></i>
        </button>
      </form>

      <div className={styles.tablist} role="tablist" aria-label="Secciones de foros">
        {forosMainTabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`${styles.tabButton} ${isActive ? styles.tabButtonActive : ""}`.trim()}
              onClick={() => handleSelectTab(tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "sugeridos" ? (
        <div className={styles.topicFilters} aria-label="Temáticas sugeridas">
          {forosTopicFilters.map((topic) => {
            const isActive = topic.id === activeTopicFilter;
            return (
              <button
                key={topic.id}
                type="button"
                className={`${styles.topicChip} ${isActive ? styles.topicChipActive : ""}`.trim()}
                onClick={() => setActiveTopicFilter(topic.id)}
              >
                {topic.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
