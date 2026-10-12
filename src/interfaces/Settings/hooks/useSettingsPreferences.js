import { useCallback } from "react";

/**
 * Owns Settings preference updates: local form state plus the global UI
 * preferences that affect the whole app.
 *
 * This is the single place where a setting's local form value is written
 * together with its app-wide side effect (locale, theme, font size). Keeping
 * them in one hook means the controller stays a thin composer and each
 * preference can be tested in isolation.
 *
 * @param {object} params
 * @param {Function} params.setSettingsState Local form state setter.
 * @param {Function} params.setLocale Locale setter.
 * @param {Function} params.setTheme Theme setter.
 * @param {Function} params.setFontSize Font-size setter.
 * @param {Array<string>} params.supportedLocales Supported locale ids.
 * @param {Record<string, *>} params.settingsState Current form state.
 * @returns {object} Preference update handlers.
 */
export default function useSettingsPreferences({
  setSettingsState,
  setLocale,
  setTheme,
  setFontSize,
  supportedLocales,
  settingsState,
}) {
  const updateSetting = useCallback(
    (settingId, value) => {
      setSettingsState((previous) => {
        if (!Object.prototype.hasOwnProperty.call(previous, settingId)) {
          return previous;
        }

        return {
          ...previous,
          [settingId]: value,
        };
      });

      if (settingId === "interface-language" && supportedLocales.includes(value)) {
        setLocale(value);
      }

      if (settingId === "theme") {
        setTheme(value);
      }

      if (settingId === "font-size") {
        setFontSize(value);
      }
    },
    [setFontSize, setLocale, setSettingsState, setTheme, supportedLocales]
  );

  const handleToggle = useCallback(
    (settingId) => updateSetting(settingId, !settingsState[settingId]),
    [settingsState, updateSetting]
  );

  const handleSelect = useCallback(
    (settingId, value) => updateSetting(settingId, value),
    [updateSetting]
  );

  return {
    updateSetting,
    handleToggle,
    handleSelect,
  };
}