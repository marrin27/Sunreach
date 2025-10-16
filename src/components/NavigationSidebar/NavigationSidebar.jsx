import { NavLink } from "../../shared/router";

import { NAV_ITEMS } from "../../shared/constants/navigation";
import styles from "./NavigationSidebar.module.css";

export function NavigationSidebar({
  activeSection,
  onNavigate,
  onAddNews,
  onLogout,
  navItems = NAV_ITEMS,
  className,
}) {
  const containerClassName = [styles.sidebar, className]
    .filter(Boolean)
    .join(" ");

  return (
    <aside className={containerClassName}>
      <div className={styles.brand}>
        <i className="fa-solid fa-newspaper" aria-hidden="true"></i>
        <span>Noticias 24/7</span>
      </div>

      <nav aria-label="Secciones principales">
        <ul className={styles.navList}>
          {navItems.map((item) => {
            const isActiveFallback = item.label === activeSection;
            if (item.path) {
              return (
                <li key={item.label}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      [
                        styles.navItem,
                        (isActive || isActiveFallback) ? styles.navItemActive : "",
                      ]
                        .filter(Boolean)
                        .join(" ")
                    }
                    onClick={() => onNavigate?.(item.label, item.path)}
                    aria-label={item.label}
                    title={item.label}
                  >
                    <i className={item.icon} aria-hidden="true"></i>
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              );
            }

            return (
              <li key={item.label}>
                <button
                  type="button"
                  className={`${styles.navItem} ${
                    isActiveFallback ? styles.navItemActive : ""
                  }`.trim()}
                  onClick={() => onNavigate?.(item.label)}
                  aria-current={isActiveFallback ? "page" : undefined}
                  aria-label={item.label}
                  title={item.label}
                >
                  <i className={item.icon} aria-hidden="true"></i>
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <button
        type="button"
        className={styles.postButton}
        onClick={() => onAddNews?.()}
        aria-label="Añadir noticia"
        title="Añadir noticia"
      >
        <i className="fa-solid fa-pen-to-square" aria-hidden="true"></i>
        <span>Añadir noticia</span>
      </button>
      <button
        type="button"
        className={`${styles.navItem} ${styles.logoutButton}`.trim()}
        onClick={() => onLogout?.()}
        aria-label="Cerrar sesión"
        title="Cerrar sesión"
      >
        <i className="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i>
        <span>Cerrar sesión</span>
      </button>
    </aside>
  );
}
