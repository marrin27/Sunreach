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
      <div className={styles.inner}>
        <div className={styles.brand}>
          <i className="fa-solid fa-newspaper" aria-hidden="true"></i>
          <span>Noticias 24/7</span>
        </div>

        <nav aria-label="Secciones principales">
          <ul className={styles.navList}>
            {navItems.map((item) => {
              const isActive = item.label === activeSection;
              return (
                <li key={item.label}>
                  <button
                    type="button"
                    className={`${styles.navItem} ${
                      isActive ? styles.navItemActive : ""
                    }`.trim()}
                    onClick={() => onNavigate?.(item.label)}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <i className={item.icon} aria-hidden="true"></i>
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.postButton}
            onClick={() => onAddNews?.()}
          >
            Añadir noticia
          </button>
          <button
            type="button"
            className={`${styles.navItem} ${styles.logoutButton}`.trim()}
            onClick={() => onLogout?.()}
          >
            <i className="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i>
            <span>Cerrar sesión</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
