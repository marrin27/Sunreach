import { useEffect, useRef, useState } from "react";

import styles from "./SecondaryOptionsMenu.module.css";

export default function SecondaryOptionsMenu({
  buttonAriaLabel,
  items = [],
  className = "",
  menuClassName = "",
  buttonClassName = "",
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    const handleOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [isMenuOpen]);

  return (
    <div
      ref={menuRef}
      className={[styles.wrapper, className].filter(Boolean).join(" ")}
      onMouseDown={(event) => event.stopPropagation()}
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        className={[styles.button, buttonClassName].filter(Boolean).join(" ")}
        onClick={() => setIsMenuOpen((current) => !current)}
        aria-haspopup="menu"
        aria-expanded={isMenuOpen}
        aria-label={buttonAriaLabel}
      >
        <i className="fa-solid fa-ellipsis-vertical" aria-hidden="true" />
      </button>

      {isMenuOpen ? (
        <div className={[styles.menu, menuClassName].filter(Boolean).join(" ")} role="menu">
          {items.map((item) => {
            if (item.type === "divider") {
              return <div key={item.id} className={styles.divider} role="separator" />;
            }

            return (
              <button
                key={item.id}
                type="button"
                className={styles.menuItem}
                role="menuitem"
                onClick={() => {
                  item.onClick?.();
                  setIsMenuOpen(false);
                }}
              >
                {item.icon ? <i className={`${item.icon} menuIcon`} aria-hidden="true" /> : null}
                {item.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
