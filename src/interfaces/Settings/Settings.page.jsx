import styles from "./Settings.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import AsideSearch from "../../components/aside/AsideSearch";
import FeaturedSourcesPanel from "../../components/aside/FeaturedSourcesPanel";
import { TrendPanel } from "../../components/aside/TrendPanel";
import AppThreeColumnScreen from "../../shared/layout/AppThreeColumnScreen";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { useSettingsController } from "./logic";

function SettingsControl({ item, onToggle, onSelect, onOpenDrilldown }) {
  if (item.type === "select") {
    return (
      <label className={styles.selectField}>
        <span className={styles.settingLabel}>{item.label}</span>
        <select
          value={item.value}
          onChange={(event) => onSelect(item.id, event.target.value)}
          aria-label={item.label}
        >
          {item.options?.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    );
  }

  if (item.type === "drilldown") {
    return (
      <button
        type="button"
        className={styles.drilldownButton}
        onClick={() => onOpenDrilldown(item.id)}
        aria-label={item.label}
      >
        <span className={styles.settingLabel}>{item.label}</span>
        <i className="fa-solid fa-chevron-right" aria-hidden="true"></i>
      </button>
    );
  }

  if (item.type === "static") {
    return (
      <div className={styles.staticField}>
        <span className={styles.settingLabel}>{item.label}</span>
        <span className={styles.staticValue}>{item.value}</span>
      </div>
    );
  }

  return (
    <button
      type="button"
      className={styles.toggleControl}
      onClick={() => onToggle(item.id)}
      role="switch"
      aria-checked={Boolean(item.value)}
      aria-label={item.label}
    >
      <span className={styles.settingLabel}>{item.label}</span>
      <span className={`${styles.toggleTrack} ${item.value ? styles.toggleTrackActive : ""}`.trim()}>
        <span className={styles.toggleThumb} />
      </span>
    </button>
  );
}

export default function SettingsPage() {
  const {
    refs,
    menuItems,
    activeSection,
    activeSectionItems,
    activeDrilldown,
    activeLevel,
    topExploreTrends,
    featuredSources,
    actions,
  } = useSettingsController();

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: actions.handleNavigate,
        onAddNews: actions.handleAddNews,
        onLogout: actions.handleLogout,
      }}
    >
      <AppThreeColumnScreen
        sidebar={<NavigationSidebar />}
        main={
          <section className={styles.settingsMain} aria-label="Configuración">
            <header className={styles.header}>
              <h1>Configuración</h1>
            </header>
            <div className={styles.settingsScrollArea} ref={refs.scrollContainerRef}>
              {activeLevel === "menu" ? (
                <nav className={styles.menuScreen} aria-label="Menú de configuración">
                  <ul>
                    {menuItems.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          className={styles.menuItem}
                          onClick={() => actions.handleSelectSection(item.id)}
                        >
                          <span className={styles.menuItemMain}>
                            <i className={item.icon} aria-hidden="true"></i>
                            <span>{item.label}</span>
                          </span>
                          <i className="fa-solid fa-chevron-right" aria-hidden="true"></i>
                        </button>
                      </li>
                    ))}
                  </ul>
                </nav>
              ) : null}

              {activeLevel === "detail" ? (
                <section className={styles.detailScreen} aria-label={`Ajustes de ${activeSection?.label ?? "sección"}`}>
                  <button
                    type="button"
                    className={styles.backButton}
                    onClick={actions.handleBackToMenu}
                    aria-label="Volver al menú de configuración"
                  >
                    <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
                    <span>{activeSection?.label}</span>
                  </button>
                  <div className={styles.detailList}>
                    {activeSectionItems.map((item) => (
                      <article key={item.id} className={styles.settingItem}>
                        <SettingsControl
                          item={item}
                          onToggle={actions.handleToggle}
                          onSelect={actions.handleSelect}
                          onOpenDrilldown={actions.handleOpenDrilldown}
                        />
                      </article>
                    ))}
                  </div>
                </section>
              ) : null}

              {activeLevel === "drilldown" && activeDrilldown ? (
                <section className={styles.detailScreen} aria-label={activeDrilldown.title}>
                  <button
                    type="button"
                    className={styles.backButton}
                    onClick={actions.handleCloseDrilldown}
                    aria-label="Volver a los ajustes de la sección"
                  >
                    <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
                    <span>{activeDrilldown.title}</span>
                  </button>
                  <div className={styles.detailList}>
                    {activeDrilldown.controls.map((item) => (
                      <article key={item.id} className={styles.settingItem}>
                        <SettingsControl
                          item={item}
                          onToggle={actions.handleToggle}
                          onSelect={actions.handleSelect}
                          onOpenDrilldown={actions.handleOpenDrilldown}
                        />
                      </article>
                    ))}
                  </div>
                </section>
              ) : null}
            </div>
          </section>
        }
        aside={
          <>
            <AsideSearch className={styles.asideSearch} onSubmit={actions.handleAsideSearchSubmit} />
            <TrendPanel
              title="Tendencias del vecindario"
              titleId="settings-trends-title"
              items={topExploreTrends}
              onAction={() => actions.handleNavigate("Explorar")}
            />
            <FeaturedSourcesPanel
              title="Fuentes destacadas"
              titleId="settings-featured-sources-title"
              items={featuredSources}
              headerActionLabel="Ver listas"
              onHeaderAction={() => actions.handleNavigate("Listas")}
              onItemClick={actions.handleFeaturedSourceClick}
            />
          </>
        }
        scrollContainerRef={refs.scrollContainerRef}
        asideRef={refs.asideRef}
        pageClassName={styles.settingsPage}
        layoutClassName={styles.settingsLayout}
        contentClassName={styles.contentArea}
        asideClassName={styles.asideRail}
      />
    </SidebarActionsProvider>
  );
}
