import styles from "./Settings.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import AsideSearch from "../../components/aside/AsideSearch";
import FeaturedSourcesPanel from "../../components/aside/FeaturedSourcesPanel";
import { TrendPanel } from "../../components/aside/TrendPanel";
import AppThreeColumnScreen from "../../shared/layout/AppThreeColumnScreen";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { useSettingsController } from "./logic";

function SettingsControl({ item, onToggle, onSelect }) {
  if (item.type === "select") {
    return (
      <label className={styles.selectField}>
        <span className={styles.selectLabel}>{item.label}</span>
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

  return (
    <button
      type="button"
      className={styles.toggleControl}
      onClick={() => onToggle(item.id)}
      role="switch"
      aria-checked={Boolean(item.value)}
      aria-label={item.label}
    >
      <span className={styles.toggleLabel}>{item.label}</span>
      <span className={`${styles.toggleTrack} ${item.value ? styles.toggleTrackActive : ""}`.trim()}>
        <span className={styles.toggleThumb} />
      </span>
    </button>
  );
}

export default function SettingsPage() {
  const { sections, refs, topExploreTrends, featuredSources, actions } = useSettingsController();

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
          <section className={styles.settingsMain} aria-label="Configuración de la cuenta">
            <header className={styles.header}>
              <h1>Configuración</h1>
            </header>
            <div className={styles.settingsScrollArea} ref={refs.scrollContainerRef}>
              {sections.map((section) => (
                <section key={section.id} className={styles.settingsSection} aria-label={section.title}>
                  <header className={styles.sectionHeader}>
                    <h2>{section.title}</h2>
                    <p>{section.description}</p>
                  </header>

                  <div className={styles.sectionItems}>
                    {section.items.map((item) => (
                      <article key={item.id} className={styles.settingItem}>
                        <SettingsControl
                          item={item}
                          onToggle={actions.handleToggle}
                          onSelect={actions.handleSelect}
                        />
                        <p className={styles.settingHint}>{item.hint}</p>
                      </article>
                    ))}
                  </div>
                </section>
              ))}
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
