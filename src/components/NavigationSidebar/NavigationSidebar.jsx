import { NAV_ITEMS } from "../../shared/constants/navigation";
import styles from "./NavigationSidebar.module.css";

export function NavigationSidebar({
  activeSection,
  isProfileNavActive = false,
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
            // El botón de perfil solo debe aparecer activo cuando se está
            // visualizando el perfil asociado a la cuenta autenticada.
            const isActive =
              item.label === "Perfil"
                ? isProfileNavActive
                : item.label === activeSection;
            return (
              <li key={item.label}>
                <button
                  type="button"
                  className={`${styles.navItem} ${
                    isActive ? styles.navItemActive : ""
                  }`.trim()}
                  onClick={() => onNavigate?.(item.label)}
                  aria-current={isActive ? "page" : undefined}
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
