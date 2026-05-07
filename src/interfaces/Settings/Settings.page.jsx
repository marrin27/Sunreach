import styles from "./Settings.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import AsideSearch from "../../components/aside/AsideSearch";
import FeaturedSourcesPanel from "../../components/aside/FeaturedSourcesPanel";
import { TrendPanel } from "../../components/aside/TrendPanel";
import AppThreeColumnScreen from "../../layout/AppThreeColumnScreen";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import { useSettingsController } from "./hooks";
import { useI18n } from "../../contexts/I18nContext";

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

  if (item.type === "buttonGroup") {
    return (
      <div className={styles.buttonGroupField}>
        <span className={styles.settingLabel}>{item.label}</span>
        <div className={styles.buttonGroup} role="group" aria-label={item.label}>
          {item.options?.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`${styles.buttonGroupItem} ${item.value === option.id ? styles.buttonGroupItemActive : ""}`.trim()}
              onClick={() => onSelect(item.id, option.id)}
              aria-pressed={item.value === option.id}
              title={option.label}
            >
              {option.icon && <i className={option.icon} aria-hidden="true"></i>}
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      </div>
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

 /**
 * SettingsPage component.
 *
 * Renders the settings interface with menu, sections, and aside panels.
 *
 * @param {Object} props - Component props.
 * @param {Function} [props.onNavigatePath] - Callback for navigation.
 * @returns {import("react").ReactElement} The SettingsPage component.
 */
export default function SettingsPage({ onNavigatePath } = {}) {
  const { t } = useI18n();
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
  } = useSettingsController({ onNavigatePath });
  const headerTitle =
    activeLevel === "drilldown" && activeDrilldown
      ? activeDrilldown.title
      : activeLevel === "detail"
        ? activeSection?.label
        : t("settings.pageTitle", {}, "Configuración");
  const shouldShowHeaderBack = activeLevel !== "menu";
  const handleHeaderBack = activeLevel === "drilldown"
    ? actions.handleCloseDrilldown
    : actions.handleBackToMenu;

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
          <section className={styles.settingsMain} aria-label={t("settings.pageTitle", {}, "Configuración")}>
            <header className={styles.header}>
              {shouldShowHeaderBack ? (
                <button
                  type="button"
                  className={styles.headerBackButton}
                  onClick={handleHeaderBack}
                  aria-label={t("settings.back", {}, "Volver")}
                >
                  <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
                </button>
              ) : null}
              <h1>{headerTitle}</h1>
            </header>
            <div className={styles.settingsScrollArea} ref={refs.scrollContainerRef}>
              {activeLevel === "menu" ? (
                <nav className={styles.menuScreen} aria-label={t("settings.menuAria", {}, "Menú de configuración")}>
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
                <section className={styles.detailScreen} aria-label={t("settings.sectionAria", { section: activeSection?.label ?? t("settings.sectionFallback", {}, "sección") }, `Ajustes de ${activeSection?.label ?? "sección"}`)}>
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
              title={t("settings.trendsTitle", {}, "Tendencias del vecindario")}
              titleId="settings-trends-title"
              items={topExploreTrends}
              onAction={() => actions.handleNavigate("Explorar")}
            />
            <FeaturedSourcesPanel
              title={t("settings.featuredSourcesTitle", {}, "Fuentes destacadas")}
              titleId="settings-featured-sources-title"
              items={featuredSources}
              headerActionLabel={t("settings.viewLists", {}, "Ver listas")}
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
