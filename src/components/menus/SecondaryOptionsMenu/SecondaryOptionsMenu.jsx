import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import styles from "./SecondaryOptionsMenu.module.css";
import { useI18n } from "../../../contexts/I18nContext";

const VIEWPORT_MARGIN = 8;

/**
 * Renders a portal-based secondary options menu.
 *
 * The menu is positioned against the trigger in viewport coordinates so it can
 * escape clipped feed cards, modals, and scroll containers while still closing
 * on outside interaction.
 *
 * @param {Object} props
 * @param {string} [props.buttonAriaLabel] Accessible label for the trigger.
 * @param {string} [props.buttonLabel] Fallback trigger label.
 * @param {Array<Object>} [props.items=[]] Menu item descriptors.
 * @returns {JSX.Element}
 */
export default function SecondaryOptionsMenu({
  buttonAriaLabel,
  buttonLabel,
  items = [],
  className = "",
  menuClassName = "",
  buttonClassName = "",
}) {
  const { t } = useI18n();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0, maxHeight: 0 });
  const wrapperRef = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  useLayoutEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    const updateMenuPosition = () => {
      const buttonElement = buttonRef.current;
      const menuElement = menuRef.current;

      if (!buttonElement || !menuElement) {
        return;
      }

      const buttonRect = buttonElement.getBoundingClientRect();
      const menuRect = menuElement.getBoundingClientRect();
      const menuFullHeight = Math.max(menuRect.height, menuElement.scrollHeight || 0);
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      const availableBottom = viewportHeight - buttonRect.bottom - VIEWPORT_MARGIN;
      const availableTop = buttonRect.top - VIEWPORT_MARGIN;

      // Prefer opening upward only when the lower viewport would clip the menu
      // and the upper side provides more usable space.
      const openUp = availableBottom < menuFullHeight && availableTop > availableBottom;
      const nextTop = openUp
        ? Math.max(VIEWPORT_MARGIN, buttonRect.top - menuFullHeight - 8)
        : Math.min(viewportHeight - menuFullHeight - VIEWPORT_MARGIN, buttonRect.bottom + 8);

      const preferredLeft = buttonRect.right - menuRect.width;
      const nextLeft = Math.min(
        Math.max(VIEWPORT_MARGIN, preferredLeft),
        viewportWidth - menuRect.width - VIEWPORT_MARGIN
      );

      const maxHeight = Math.max(120, openUp ? availableTop - 8 : availableBottom - 8);

      const roundedTop = Math.round(nextTop);
      const roundedLeft = Math.round(nextLeft);
      const roundedMaxHeight = Math.round(maxHeight);

      setMenuPosition((previous) => {
        if (
          previous.top === roundedTop &&
          previous.left === roundedLeft &&
          previous.maxHeight === roundedMaxHeight
        ) {
          return previous;
        }

        return {
          top: roundedTop,
          left: roundedLeft,
          maxHeight: roundedMaxHeight,
        };
      });
    };

    updateMenuPosition();
    window.addEventListener("resize", updateMenuPosition);
    window.addEventListener("scroll", updateMenuPosition, true);

    return () => {
      window.removeEventListener("resize", updateMenuPosition);
      window.removeEventListener("scroll", updateMenuPosition, true);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    const handleOutside = (event) => {
      if (wrapperRef.current?.contains(event.target) || menuRef.current?.contains(event.target)) {
        return;
      }
      setIsMenuOpen(false);
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutside, true);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutside, true);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isMenuOpen]);

  return (
    <div
      ref={wrapperRef}
      className={[styles.wrapper, className].filter(Boolean).join(" ")}
      onMouseDown={(event) => event.stopPropagation()}
      onClick={(event) => event.stopPropagation()}
    >
      <button
        ref={buttonRef}
        type="button"
        className={[styles.button, buttonClassName].filter(Boolean).join(" ")}
        onClick={() => setIsMenuOpen((current) => !current)}
        aria-haspopup="menu"
        aria-expanded={isMenuOpen}
        aria-label={buttonAriaLabel ?? buttonLabel ?? t("common.moreOptions", {}, "Más opciones")}
      >
        <i className="fa-solid fa-ellipsis-vertical" aria-hidden="true" />
      </button>

      {isMenuOpen
        ? createPortal(
            <div
              ref={menuRef}
              className={[styles.menu, menuClassName].filter(Boolean).join(" ")}
              role="menu"
              style={{
                top: `${menuPosition.top}px`,
                left: `${menuPosition.left}px`,
                maxHeight: `${menuPosition.maxHeight}px`,
              }}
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
                    {item.labelKey ? t(item.labelKey, item.labelParams ?? {}, item.label ?? item.id) : item.label}
                  </button>
                );
              })}
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
