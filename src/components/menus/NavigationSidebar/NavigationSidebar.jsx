import { useContext } from "react";
<<<<<<< HEAD
import { NAV_ITEMS, resolveNavigationId } from "../../../platform/next/routing/helpers/navigationRegistry";
=======
import { NAV_ITEMS, resolveNavigationId } from "../../../app/next/routing/helpers/navigationRegistry";
>>>>>>> improving_ui
import AppShellContext from "../../../shared/contexts/AppShellContext";
import { useSidebarActions } from "../../../shared/contexts/SidebarActionsContext";
import { useI18n } from "../../../shared/contexts/I18nContext";
import styles from "./NavigationSidebar.module.css";


export function NavigationSidebar({
  activeSection,
  isProfileNavActive,
  onNavigate,
  onAddNews,
  onLogout,
  navItems = NAV_ITEMS,
  className,
  homeHasUpdates = true,
  unreadNotificationsCount = 3,
}) {
  const appShellContext = useContext(AppShellContext);
  const { t } = useI18n();
  const sidebarActions = useSidebarActions();
  const resolvedActiveSection = activeSection ?? appShellContext?.activeSection;
  const resolvedIsProfileNavActive =
    isProfileNavActive ?? appShellContext?.isProfileNavActive ?? false;
  const resolvedOnNavigate =
    onNavigate ?? sidebarActions?.onNavigate ?? appShellContext?.onNavigateSection;
  const resolvedOnAddNews =
    onAddNews ?? sidebarActions?.onAddNews ?? appShellContext?.onRequestAddNews;
  const resolvedOnLogout =
    onLogout ?? sidebarActions?.onLogout ?? appShellContext?.onLogout;
  const containerClassName = [styles.sidebar, className]
    .filter(Boolean)
    .join(" ");
  const resolvedUnreadCount =
    Number.isFinite(unreadNotificationsCount) && unreadNotificationsCount > 0
      ? unreadNotificationsCount
      : 0;
  const formattedUnreadCount =
    resolvedUnreadCount > 99 ? "99+" : String(resolvedUnreadCount);
  const resolvedActiveDestination = resolveNavigationId(resolvedActiveSection);

  return (
    <aside className={containerClassName}>
      <div className={styles.brand}>
        <i className="fa-solid fa-newspaper" aria-hidden="true"></i>
        <span>{t("app.brand", {}, "Noticias 24/7")}</span>
      </div>

      <nav aria-label={t("nav.ariaLabel", {}, "Secciones principales")}>
        <ul className={styles.navList}>
          {navItems.map((item) => {
            // El botón de perfil solo debe aparecer activo cuando se está
            // visualizando el perfil asociado a la cuenta autenticada.
            const isActive =
              item.destinationId === "profile"
                ? resolvedIsProfileNavActive
                : item.destinationId === resolvedActiveDestination;
            const hasHomeUpdates = item.destinationId === "home" && homeHasUpdates;
            const hasUnreadNotifications =
              item.destinationId === "notifications" && resolvedUnreadCount > 0;
            return (
              <li key={item.destinationId}>
                <button
                  type="button"
                  className={`${styles.navItem} ${
                    isActive ? styles.navItemActive : ""
                  }`.trim()}
                  onClick={() => resolvedOnNavigate?.(item.destinationId)}
                  aria-current={isActive ? "page" : undefined}
                  aria-label={t(`nav.items.${item.destinationId}`, {}, item.label)}
                  title={t(`nav.items.${item.destinationId}`, {}, item.label)}
                >
                  <span className={styles.navIcon} aria-hidden="true">
                    <i className={item.icon}></i>
                    {hasHomeUpdates ? (
                      <span className={styles.navDot} />
                    ) : null}
                    {hasUnreadNotifications ? (
                      <span className={styles.navBadge}>{formattedUnreadCount}</span>
                    ) : null}
                  </span>
                  <span className={styles.navLabel}>{t(`nav.items.${item.destinationId}`, {}, item.label)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <button
        type="button"
        className={styles.newsButton}
        onClick={() => resolvedOnAddNews?.()}
        aria-label={t("nav.addNews", {}, "Añadir noticia")}
        title={t("nav.addNews", {}, "Añadir noticia")}
      >
        <i className="fa-solid fa-pen-to-square" aria-hidden="true"></i>
        <span className={styles.navLabel}>{t("nav.addNews", {}, "Añadir noticia")}</span>
      </button>
      <button
        type="button"
        className={`${styles.navItem} ${styles.logoutButton}`.trim()}
        onClick={() => resolvedOnLogout?.()}
        aria-label={t("nav.logout", {}, "Cerrar sesión")}
        title={t("nav.logout", {}, "Cerrar sesión")}
      >
        <i className="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i>
        <span className={styles.navLabel}>{t("nav.logout", {}, "Cerrar sesión")}</span>
      </button>
    </aside>
  );
}
