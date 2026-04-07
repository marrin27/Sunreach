/**
 * @file Estado y persistencia de vista para la aplicación: uiStore.
 */
import { createContext, useContext, useMemo, useState, useEffect } from "react";
import { logFontSizeDebug, readFontSizeDomSnapshot } from "../../shared/utils/debug/fontSizeDebug";
import { hasClientAuthSession } from "../../shared/navigation/authNavigationContract";

const UiStoreContext = createContext(null);

const THEME_STORAGE_KEY = "app-theme";
const FONT_SIZE_STORAGE_KEY = "app-font-size";

function getCurrentTheme() {
  if (typeof window === "undefined") return "system";
  const stored = localStorage.getItem(THEME_STORAGE_KEY) || "system";
  return stored;
}

function getCurrentFontSize() {
  if (typeof window === "undefined") return "medium";
  const stored = localStorage.getItem(FONT_SIZE_STORAGE_KEY) || "medium";
  return stored;
}

function getSystemTheme() {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme) {
  if (typeof document === "undefined") return;
  const effectiveTheme = theme === "system" ? getSystemTheme() : theme;
  document.documentElement.setAttribute("data-theme", effectiveTheme);
  localStorage.setItem(THEME_STORAGE_KEY, theme);
}

function applyFontSize(size) {
  if (typeof document === "undefined") return;

  const snapshotBefore = readFontSizeDomSnapshot();
  document.documentElement.setAttribute("data-font-size", size);
  localStorage.setItem(FONT_SIZE_STORAGE_KEY, size);

  const snapshotAfter = readFontSizeDomSnapshot();
  logFontSizeDebug("ui-store.apply-font-size", {
    requestedSize: size,
    snapshotBefore,
    snapshotAfter,
  });
}

export function UiStoreProvider({ children }) {
  // CRITICAL: Initialize as false always to avoid hydration mismatch.
  // isAuthenticated will be synced in useEffect after hydration completes.
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  const [theme, setThemeState] = useState(() => getCurrentTheme());
  const [fontSize, setFontSizeState] = useState(() => getCurrentFontSize());

  // Sync isAuthenticated after hydration
  useEffect(() => {
    setIsAuthenticated(hasClientAuthSession());
  }, []);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    applyFontSize(fontSize);
  }, [fontSize]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      if (theme === "system") {
        applyTheme("system");
      }
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [theme]);

  const setTheme = (newTheme) => {
    setThemeState(newTheme);
  };

  const setFontSize = (newSize) => {
    logFontSizeDebug("ui-store.set-font-size", {
      previousSize: fontSize,
      nextSize: newSize,
      domSnapshot: readFontSizeDomSnapshot(),
    });
    setFontSizeState(newSize);
  };

  const value = useMemo(
    () => ({
      isAuthenticated,
      setIsAuthenticated,
      theme,
      setTheme,
      fontSize,
      setFontSize,
    }),
    [isAuthenticated, theme, fontSize]
  );

  return <UiStoreContext.Provider value={value}>{children}</UiStoreContext.Provider>;
}

export function useUiStore() {
  const context = useContext(UiStoreContext);
  if (!context) throw new Error("useUiStore debe usarse dentro de UiStoreProvider");
  return context;
}
