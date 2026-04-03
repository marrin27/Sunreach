import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const APPEARANCE_STORAGE_KEY = "app.appearance.settings.v1";
const THEME_OPTIONS = ["system", "light", "dark"];
const FONT_SIZE_OPTIONS = ["small", "medium", "large"];

const AppearanceContext = createContext(null);

function readStoredAppearanceSettings() {
  if (typeof window === "undefined") {
    return { theme: "system", fontSize: "medium" };
  }

  try {
    const rawValue = window.localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (!rawValue) {
      return { theme: "system", fontSize: "medium" };
    }
    const parsed = JSON.parse(rawValue);
    return {
      theme: THEME_OPTIONS.includes(parsed?.theme) ? parsed.theme : "system",
      fontSize: FONT_SIZE_OPTIONS.includes(parsed?.fontSize) ? parsed.fontSize : "medium",
    };
  } catch (error) {
    return { theme: "system", fontSize: "medium" };
  }
}

function resolveSystemTheme() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function AppearanceProvider({ children }) {
  const initialValues = readStoredAppearanceSettings();
  const [theme, setTheme] = useState(initialValues.theme);
  const [fontSize, setFontSize] = useState(initialValues.fontSize);
  const [systemTheme, setSystemTheme] = useState(resolveSystemTheme);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    if (typeof window.matchMedia !== "function") return undefined;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemThemeChange = () => {
      setSystemTheme(mediaQuery.matches ? "dark" : "light");
    };

    mediaQuery.addEventListener("change", handleSystemThemeChange);
    return () => mediaQuery.removeEventListener("change", handleSystemThemeChange);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(
      APPEARANCE_STORAGE_KEY,
      JSON.stringify({
        theme,
        fontSize,
      })
    );
  }, [theme, fontSize]);

  const resolvedTheme = theme === "system" ? systemTheme : theme;

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.dataset.theme = resolvedTheme;
    root.dataset.fontSize = fontSize;
  }, [resolvedTheme, fontSize]);

  const updateTheme = useCallback((nextTheme) => {
    if (!THEME_OPTIONS.includes(nextTheme)) return;
    setTheme(nextTheme);
  }, []);

  const updateFontSize = useCallback((nextSize) => {
    if (!FONT_SIZE_OPTIONS.includes(nextSize)) return;
    setFontSize(nextSize);
  }, []);

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      fontSize,
      setTheme: updateTheme,
      setFontSize: updateFontSize,
      themeOptions: THEME_OPTIONS,
      fontSizeOptions: FONT_SIZE_OPTIONS,
    }),
    [fontSize, resolvedTheme, theme, updateFontSize, updateTheme]
  );

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}

export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) {
    throw new Error("useAppearance debe usarse dentro de AppearanceProvider");
  }
  return context;
}

export default AppearanceContext;
