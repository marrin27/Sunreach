import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import {
  hasClientAuthSession,
  subscribeClientAuthSession,
} from "@/application/auth/authSession";

const UiStoreContext = createContext(null);

const THEME_STORAGE_KEY = "app-theme";
const FONT_SIZE_STORAGE_KEY = "app-font-size";

/**
 * Reads the persisted theme preference.
 *
 * @returns {"system"|"light"|"dark"} Stored theme preference.
 */
function getCurrentTheme() {
  if (typeof window === "undefined") return "system";
  const stored = localStorage.getItem(THEME_STORAGE_KEY) || "system";
  return stored;
}

/**
 * Reads the persisted font-size preference.
 *
 * @returns {string} Stored font-size id.
 */
function getCurrentFontSize() {
  if (typeof window === "undefined") return "medium";
  const stored = localStorage.getItem(FONT_SIZE_STORAGE_KEY) || "medium";
  return stored;
}

/**
 * Resolves the current system theme.
 *
 * @returns {"light"|"dark"} Effective system theme.
 */
function getSystemTheme() {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * Applies a theme preference to the document root and localStorage.
 *
 * @param {"system"|"light"|"dark"} theme Theme preference.
 * @returns {void}
 */
function applyTheme(theme) {
  if (typeof document === "undefined") return;
  const effectiveTheme = theme === "system" ? getSystemTheme() : theme;
  try {
    document.documentElement.setAttribute("data-theme", effectiveTheme);
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  } catch {
    // ignore storage/theme application errors
  }
}

/**
 * Applies a font-size preference to the document root and localStorage.
 *
 * @param {string} size Font-size id.
 * @returns {void}
 */
function applyFontSize(size) {
  if (typeof document === "undefined") return;
  try {
    document.documentElement.setAttribute("data-font-size", size);
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(FONT_SIZE_STORAGE_KEY, size);
    }
  } catch {
    // ignore storage/font-size application errors
  }
}

/**
 * Provides global UI preferences and client auth state.
 *
 * Auth state (`isAuthenticated`) starts from `hasClientAuthSession()` and is
 * kept in sync with `authSession` via `subscribeClientAuthSession`. The
 * `setIsAuthenticated` setter updates local state immediately and is kept for
 * backward compatibility with route handlers (Login/SignUp); the bootstrap
 * hook in `AppProviders` owns the authoritative session resolution.
 *
 * @param {object} props
 * @param {import("react").ReactNode} props.children Provider subtree.
 * @returns {import("react").ReactElement} UI store provider.
 */
export function UiStoreProvider({ children }) {
  const [isAuthenticated, setIsAuthenticatedState] = useState(() => hasClientAuthSession());
  const [theme, setThemeState] = useState(() => getCurrentTheme());
  const [fontSize, setFontSizeState] = useState(() => getCurrentFontSize());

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

  useEffect(() => {
    const unsubscribe = subscribeClientAuthSession(() => {
      setIsAuthenticatedState(hasClientAuthSession());
    });
    return unsubscribe;
  }, []);

  const setTheme = useCallback((newTheme) => {
    setThemeState(newTheme);
  }, []);

  const setFontSize = useCallback((newSize) => {
    setFontSizeState(newSize);
  }, []);

  const setIsAuthenticated = useCallback((next) => {
  setIsAuthenticatedState(Boolean(next));
}, []);

  const value = useMemo(
    () => ({
      isAuthenticated,
      setIsAuthenticated,
      theme,
      setTheme,
      fontSize,
      setFontSize,
    }),
    [isAuthenticated, setIsAuthenticated, theme, setTheme, fontSize, setFontSize]
  );

  return <UiStoreContext.Provider value={value}>{children}</UiStoreContext.Provider>;
}

/**
 * Reads the global UI store.
 *
 * @returns {object} Auth state, theme state, and font-size state.
 */
export function useUiStore() {
  const context = useContext(UiStoreContext);
  if (!context) throw new Error("useUiStore must be used within UiStoreProvider");
  return context;
}