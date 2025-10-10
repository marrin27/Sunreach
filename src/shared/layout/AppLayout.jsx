import PropTypes from "prop-types";

import { NAV_ITEMS } from "../constants/navigation";
import styles from "./AppLayout.module.css";

function classNames(...values) {
  return values.filter(Boolean).join(" ");
}

export default function AppLayout({
  activeSection,
  onNavigateSection,
  onRequestAddNews,
  onLogout,
  mainClassName,
  pageClassName,
  children,
  navItems = NAV_ITEMS,
  brandLabel = "Noticias 24/7",
}) {
  const handleNavigate = (label) => {
    if (onNavigateSection) {
      onNavigateSection(label);
    }
  };

  const handleAddNews = () => {
    if (onRequestAddNews) {
      onRequestAddNews();
    }
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    }
  };

  return (
    <div className={classNames(styles.page, pageClassName)}>
      <div className={styles.layout}>
        <div className={styles.sidebarColumn}>
          <aside className={styles.sidebar}>
            <div className={styles.brand}>
              <i className="fa-solid fa-newspaper" aria-hidden="true"></i>
              <span>{brandLabel}</span>
            </div>

            <nav aria-label="Secciones principales">
              <ul className={styles.navList}>
                {navItems.map((item) => {
                  const isActive = item.label === activeSection;
                  return (
                    <li key={item.label}>
                      <button
                        type="button"
                      className={classNames(
                        styles.navItem,
                        isActive ? styles.navItemActive : null
                      )}
                        onClick={() => handleNavigate(item.label)}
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

            <button
              type="button"
              className={styles.postButton}
              onClick={handleAddNews}
            >
              Añadir noticia
            </button>

            <button
              type="button"
            className={classNames(styles.navItem, styles.logoutButton)}
              onClick={handleLogout}
            >
              <i
                className="fa-solid fa-arrow-right-from-bracket"
                aria-hidden="true"
              ></i>
              <span>Cerrar sesión</span>
            </button>
          </aside>
        </div>

        <main className={classNames(styles.main, mainClassName)}>
          {children}
        </main>
      </div>
    </div>
  );
}

AppLayout.propTypes = {
  activeSection: PropTypes.string,
  onNavigateSection: PropTypes.func,
  onRequestAddNews: PropTypes.func,
  onLogout: PropTypes.func,
  mainClassName: PropTypes.string,
  pageClassName: PropTypes.string,
  children: PropTypes.node,
  navItems: PropTypes.arrayOf(
    PropTypes.shape({
      icon: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ),
  brandLabel: PropTypes.string,
};
