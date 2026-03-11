import { useContext } from "react";
import { NAV_ITEMS } from "../../../shared/constants/navigation";
import AppShellContext from "../../../shared/contexts/AppShellContext";
import { useSidebarActions } from "../../../shared/contexts/SidebarActionsContext";
import styles from "./NavigationSidebar.module.css";

const SECTION_TO_DESTINATION = {
  Inicio: "home",
  Explorar: "explore",
  Foros: "foros",
  Siguiendo: "following",
  Historial: "history",
  Notificaciones: "notifications",
  Listas: "lists",
  Perfil: "profile",
};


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
  const resolvedActiveDestination = SECTION_TO_DESTINATION[resolvedActiveSection] ?? resolvedActiveSection ?? null;

  return (
    <aside className={containerClassName}>
      <div className={styles.brand}>
        <i className="fa-solid fa-newspaper" aria-hidden="true"></i>
        <span>Noticias 24/7</span>
      </div>

      <nav aria-label="Secciones principales">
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
                  aria-label={item.label}
                  title={item.label}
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
                  <span className={styles.navLabel}>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <button
        type="button"
        className={styles.postButton}
        onClick={() => resolvedOnAddNews?.()}
        aria-label="Añadir noticia"
        title="Añadir noticia"
      >
        <i className="fa-solid fa-pen-to-square" aria-hidden="true"></i>
        <span className={styles.navLabel}>Añadir noticia</span>
      </button>
      <button
        type="button"
        className={`${styles.navItem} ${styles.logoutButton}`.trim()}
        onClick={() => resolvedOnLogout?.()}
        aria-label="Cerrar sesión"
        title="Cerrar sesión"
      >
        <i className="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i>
        <span className={styles.navLabel}>Cerrar sesión</span>
      </button>
    </aside>
  );
}
