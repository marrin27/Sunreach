import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { logFontSizeDebug, readFontSizeDomSnapshot } from "@/utils/debug/fontSizeDebug";
import { fetchAuthenticatedUser } from "@/application/auth/authApi";
import {
  buildLoginPath,
  clearClientAuthSession,
  hasClientAuthSession,
  persistClientAuthUser,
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
  document.documentElement.setAttribute("data-theme", effectiveTheme);
  localStorage.setItem(THEME_STORAGE_KEY, theme);
}

/**
 * Applies a font-size preference to the document root and localStorage.
 *
 * @param {string} size Font-size id.
 * @returns {void}
 */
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

/**
 * Provides global UI preferences and client auth state.
 *
 * Auth starts as false to avoid hydration mismatches and is synchronized after
 * client hydration.
 *
 * @param {object} props
 * @param {import("react").ReactNode} props.children Provider subtree.
 * @returns {import("react").ReactElement} UI store provider.
 */
export function UiStoreProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [theme, setThemeState] = useState(() => getCurrentTheme());
  const [fontSize, setFontSizeState] = useState(() => getCurrentFontSize());

  useEffect(() => {
    const isLoginPath = typeof window !== "undefined" && window.location.pathname === "/login";
    if (isLoginPath) {
      setIsAuthenticated(false);
      return undefined;
    }

    const hasSession = hasClientAuthSession();
    let isMounted = true;
    setIsAuthenticated(hasSession);

    if (hasSession) {
      fetchAuthenticatedUser()
        .then((user) => {
          if (!isMounted) return;
          persistClientAuthUser(user);
        })
        .catch(() => {
          if (!isMounted) return;
          clearClientAuthSession();
          setIsAuthenticated(false);

          if (typeof window !== "undefined" && window.location.pathname !== "/login") {
            const currentPath = `${window.location.pathname}${window.location.search}`;
            window.location.replace(buildLoginPath(currentPath));
          }
        });
    }

    return () => {
      isMounted = false;
    };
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

  const setFontSize = useMemo(() => {
    return (newSize) => {
      logFontSizeDebug("ui-store.set-font-size", {
        previousSize: fontSize,
        nextSize: newSize,
        domSnapshot: readFontSizeDomSnapshot(),
      });
      setFontSizeState(newSize);
    };
  }, [fontSize]);

  const value = useMemo(
    () => ({
      isAuthenticated,
      setIsAuthenticated,
      theme,
      setTheme,
      fontSize,
      setFontSize,
    }),
    [isAuthenticated, theme, fontSize,setFontSize]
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
