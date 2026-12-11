import { useContext } from "react";
import { NAV_ITEMS, resolveNavigationId } from "@/application/navigation/sections";
import AppShellContext from "@/application/appShell/context/AppShellContext";
import { useSidebarActions } from "@/components/menus/NavigationSidebar/contexts/SidebarActionsContext";
import { useI18n } from "@/i18n/I18nContext";
import styles from "./NavigationSidebar.module.css";

/**
 * Renders the primary application navigation rail.
 *
 * Actions can be provided directly, through `SidebarActionsContext`, or through
 * `AppShellContext`. That precedence lets standalone route shells override
 * navigation without forcing every page to prop-drill sidebar handlers.
 *
 * @param {Object} props
 * @returns {JSX.Element}
 */
export function NavigationSidebar({
  activeSection,
  isProfileNavActive,
  onNavigate,
  onAddPost,
  onLogout,
  navItems = NAV_ITEMS,
  className,
  homeHasUpdates = true,
  // The backend has no unread metadata in v0 (`GET /notifications` returns no
  // read state and there is no unread-count endpoint), so the badge is not
  // synthesized with a placeholder count.
  unreadNotificationsCount = 0,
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
    onAddPost ?? sidebarActions?.onAddPost ?? appShellContext?.onRequestAddPost;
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
        <span className={styles.brandLogo} aria-hidden="true">
          <img
            src="/images/logo192.png"
            alt=""
          />
        </span>
        <span className={styles.brandName}>{t("app.brand")}</span>
      </div>

      <nav aria-label={t("nav.ariaLabel")}>
        <ul className={styles.navList}>
          {navItems.map((item) => {
            // The profile button is active only for the authenticated account
            // profile, not for every arbitrary user profile route.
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
                  aria-label={t(`nav.items.${item.destinationId}`)}
                  title={t(`nav.items.${item.destinationId}`)}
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
                  <span className={styles.navLabel}>{t(`nav.items.${item.destinationId}`)}</span>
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
        aria-label={t("nav.addPost")}
        title={t("nav.addPost")}
      >
        <i className="fa-solid fa-pen-to-square" aria-hidden="true"></i>
        <span className={styles.navLabel}>{t("nav.addPost")}</span>
      </button>
      <button
        type="button"
        className={`${styles.navItem} ${styles.logoutButton}`.trim()}
        onClick={() => resolvedOnLogout?.()}
        aria-label={t("nav.logout")}
        title={t("nav.logout")}
      >
        <i className="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i>
        <span className={styles.navLabel}>{t("nav.logout")}</span>
      </button>
    </aside>
  );
}