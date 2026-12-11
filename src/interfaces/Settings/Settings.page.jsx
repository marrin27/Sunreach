import styles from "./Settings.module.css";
import { NavigationSidebar } from "@/components/menus/NavigationSidebar";
import SettingsAside from "./parts/SettingsAside/SettingsAside";
import AppThreeColumnScreen from "@/layout/AppThreeColumnScreen";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/contexts/SidebarActionsContext";
import { useSidebarActionsValue } from "@/hooks/useSidebarActionsValue";
import { useSettingsController } from "./hooks";
import { isSettingApplied } from "./hooks/useSettingsPreferences";
import PendingFeatureNotice from "@/components/feedback/PendingFeatureNotice";
import { useI18n } from "@/i18n/I18nContext";

const PENDING_TAG_STYLE = {
  display: "block",
  marginTop: 2,
  fontSize: "0.75rem",
  opacity: 0.7,
};

/**
 * Tells whether an item is an editable control whose value is not applied yet.
 *
 * @param {{id: string, type?: string}} item Settings item descriptor.
 * @returns {boolean} True for editable controls without an app-wide effect.
 */
function isPendingSetting(item) {
  const isEditable = item.type !== "static" && item.type !== "drilldown";
  return isEditable && !isSettingApplied(item.id);
}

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
    featuredSourcesError,
    actions,
  } = useSettingsController({ onNavigatePath });
  const headerTitle =
    activeLevel === "drilldown" && activeDrilldown
      ? activeDrilldown.title
      : activeLevel === "detail"
        ? activeSection?.label
        : t("settings.pageTitle", {}, "Settings");
  const shouldShowHeaderBack = activeLevel !== "menu";
  const handleHeaderBack = activeLevel === "drilldown"
    ? actions.handleCloseDrilldown
    : actions.handleBackToMenu;

  const renderSettingItems = (items) => {
    const hasPendingItems = items.some(isPendingSetting);

    return (
      <div className={styles.detailList}>
        {hasPendingItems ? (
          <PendingFeatureNotice
            message={t(
              "settings.pendingNotice",
              {},
              "Settings marked as in development can be changed but are not saved yet: the backend endpoint is still under development."
            )}
          />
        ) : null}
        {items.map((item) => (
          <article key={item.id} className={styles.settingItem}>
            <SettingsControl item={item} onToggle={actions.handleToggle} onSelect={actions.handleSelect} onOpenDrilldown={actions.handleOpenDrilldown} />
            {isPendingSetting(item) ? (
              <span className={styles.settingLabel} style={PENDING_TAG_STYLE}>
                {t("settings.pendingTag", {}, "In development")}
              </span>
            ) : null}
          </article>
        ))}
      </div>
    );
  };

  const settingsMain = (
    <section className={styles.settingsMain} aria-label={t("settings.pageTitle", {}, "Settings")}>
      <header className={styles.header}>
        {shouldShowHeaderBack ? (
          <button type="button" className={styles.headerBackButton} onClick={handleHeaderBack} aria-label={t("settings.back", {}, "Back")}>
            <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
          </button>
        ) : null}
        <h1>{headerTitle}</h1>
      </header>
      <div className={styles.settingsScrollArea} ref={refs.scrollContainerRef}>
        {activeLevel === "menu" ? (
          <nav className={styles.menuScreen} aria-label={t("settings.menuAria", {}, "Settings menu")}>
            <ul>
              {menuItems.map((item) => (
                <li key={item.id}>
                  <button type="button" className={styles.menuItem} onClick={() => actions.handleSelectSection(item.id)}>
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
          <section className={styles.detailScreen} aria-label={t("settings.sectionAria", { section: activeSection?.label ?? t("settings.sectionFallback", {}, "section") }, `${activeSection?.label ?? "Section"} settings`)}>
            {renderSettingItems(activeSectionItems)}
          </section>
        ) : null}
        {activeLevel === "drilldown" && activeDrilldown ? (
          <section className={styles.detailScreen} aria-label={activeDrilldown.title}>
            {renderSettingItems(activeDrilldown.controls)}
          </section>
        ) : null}
      </div>
    </section>
  );

  const settingsAside = (
    <SettingsAside
      topExploreTrends={topExploreTrends}
      featuredSources={featuredSources}
      featuredSourcesError={featuredSourcesError}
      onAsideSearchSubmit={actions.handleAsideSearchSubmit}
      onNavigate={actions.handleNavigate}
      onOpenProfile={actions.handleOpenProfile}
    />
  );

  const sidebarActions = useSidebarActionsValue({
    onNavigate: actions.handleNavigate,
    onAddPost: actions.handleAddPost,
    onLogout: actions.handleLogout,
  });

  return (
    <SidebarActionsProvider value={sidebarActions}>
      <AppThreeColumnScreen
        sidebar={<NavigationSidebar />}
        main={settingsMain}
        aside={settingsAside}
        scrollContainerRef={refs.scrollContainerRef}
        asideRef={refs.asideRef}
        layoutClassName={styles.settingsLayout}
        contentClassName={styles.contentArea}
        asideClassName={styles.asideRail}
      />
    </SidebarActionsProvider>
  );
}
