import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import styles from "./SecondaryOptionsMenu.module.css";

export default function SecondaryOptionsMenu({
  buttonAriaLabel,
  items = [],
  className = "",
  menuClassName = "",
  buttonClassName = "",
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const wrapperRef = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  const updateMenuPosition = useCallback(() => {
    if (!isMenuOpen || !buttonRef.current || !menuRef.current) {
      return;
    }

    const rect = buttonRef.current.getBoundingClientRect();
    const menuHeight = menuRef.current.offsetHeight;
    const menuWidth = Math.max(menuRef.current.offsetWidth, 220);
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const rightAlignedLeft = rect.right - menuWidth;
    const clampedLeft = Math.max(8, Math.min(rightAlignedLeft, viewportWidth - menuWidth - 8));

    const spaceBelow = viewportHeight - rect.bottom - 8;
    const spaceAbove = rect.top - 8;
    const shouldOpenUp = spaceBelow < menuHeight && spaceAbove > menuHeight;

    const nextStyle = shouldOpenUp
      ? { position: "fixed", left: clampedLeft, bottom: Math.max(8, viewportHeight - rect.top + 8) }
      : { position: "fixed", left: clampedLeft, top: Math.min(viewportHeight - menuHeight - 8, rect.bottom + 8) };

    setMenuStyle(nextStyle);
  }, [isMenuOpen]);

  useLayoutEffect(() => {
    updateMenuPosition();
  }, [isMenuOpen, items, updateMenuPosition]);

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    const handleOutside = (event) => {
      const wrapper = wrapperRef.current;
      if (wrapper && !wrapper.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    const handleViewportChange = () => {
      updateMenuPosition();
    };

    document.addEventListener("pointerdown", handleOutside, true);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);

    return () => {
      document.removeEventListener("pointerdown", handleOutside, true);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("scroll", handleViewportChange, true);
    };
  }, [isMenuOpen, updateMenuPosition]);

  return (
    <div
      ref={wrapperRef}
      className={[styles.wrapper, className].filter(Boolean).join(" ")}
      onMouseDown={(event) => event.stopPropagation()}
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        ref={buttonRef}
        className={[styles.button, buttonClassName].filter(Boolean).join(" ")}
        onClick={() => setIsMenuOpen((current) => !current)}
        aria-haspopup="menu"
        aria-expanded={isMenuOpen}
        aria-label={buttonAriaLabel}
      >
        <i className="fa-solid fa-ellipsis-vertical" aria-hidden="true" />
      </button>

      {isMenuOpen ? (
        <div
          ref={menuRef}
          className={[styles.menu, menuClassName].filter(Boolean).join(" ")}
          style={menuStyle ?? undefined}
          role="menu"
        >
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
