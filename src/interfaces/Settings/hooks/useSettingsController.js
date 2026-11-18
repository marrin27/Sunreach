import { useMemo, useRef, useState, useEffect, useCallback } from "react";

import { useAppShell } from "@/application/appShell/context/AppShellContext";
import useParallelAsideScroll from "@/hooks/useParallelAsideScroll";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import { buildSettingsPath } from "@/application/routing/viewPaths";
import { useI18n } from "@/i18n/I18nContext";
import { useUiStore } from "@/application/state/uiStore";
import useSettingsPreferences from "./useSettingsPreferences";
import useSettingsSectionState from "./useSettingsSectionState";
import { useFeaturedSources } from "@/features/user";
import useTopExploreTrends from "@/features/explore/hooks/useTopExploreTrends";
import { isMockApiMode } from "@/api/httpClient";
import {
  SETTINGS_BY_SECTION,
  SETTINGS_DRILLDOWN,
  SETTINGS_MENU,
} from "../feature-data";

/**
 * Builds the initial flat settings value map from section and drilldown data.
 *
 * @returns {Record<string, *>} Setting values keyed by control id.
 */
function buildInitialSettingsState() {
  const baseState = {};

  Object.values(SETTINGS_BY_SECTION).forEach((items) => {
    items.forEach((item) => {
      if (Object.prototype.hasOwnProperty.call(item, "defaultValue")) {
        baseState[item.id] = item.defaultValue;
      }
    });
  });

  Object.values(SETTINGS_DRILLDOWN).forEach((group) => {
    group.controls.forEach((control) => {
      if (Object.prototype.hasOwnProperty.call(control, "defaultValue")) {
        baseState[control.id] = control.defaultValue;
      }
    });
  });

  return baseState;
}

/**
 * Resolves a translated option label while preserving stable option ids.
 *
 * @param {Function} t Translation function.
 * @param {Object|null|undefined} option Option descriptor.
 * @returns {string}
 */
function resolveOptionLabel(t, option) {
  if (!option) return "";
  return t(option.labelKey, {}, option.id);
}

/**
 * Hydrates a settings item with translated labels.
 *
 * @param {Function} t Translation function.
 * @param {Object|null|undefined} item Settings item descriptor.
 * @returns {Object|null|undefined}
 */
function hydrateItemLabel(t, item) {
  if (!item) return item;
  const label = t(item.labelKey, {}, item.id);
  const value = item.valueKey ? t(item.valueKey, {}, item.valueKey) : item.value;
  if (!Array.isArray(item.options)) {
    return { ...item, label, value };
  }

  return {
    ...item,
    label,
    value,
    options: item.options.map((option) => ({
      ...option,
      label: resolveOptionLabel(t, option),
    })),
  };
}

/**
 * Coordinates Settings navigation, local values, global UI preferences, and aside actions.
 *
 * Settings keeps a local flat map for form rendering, but synchronizes the
 * global UI preferences that affect the whole app (`theme` and `font-size`)
 * through the UI store.
 *
 * @param {Object} [params]
 * @param {Function} [params.onNavigatePath] Route path update callback.
 * @returns {Object} Settings render model, refs, and action handlers.
 */
export default function useSettingsController({ onNavigatePath } = {}) {
  const { featuredSources, error: featuredSourcesError } = useFeaturedSources();
  const viewStateScope = useViewStateScope();
  const { locale, setLocale, supportedLocales, t } = useI18n();
  const { setTheme, setFontSize, theme: uiTheme, fontSize: uiFontSize } = useUiStore();
  const initialSectionId = viewStateScope?.initialSectionId ?? null;
  const { onNavigateSection, onRequestAddPost, onLogout, onSubmitGlobalSearch, onOpenProfile } =
    useAppShell();

  const scrollContainerRef = useRef(null);
  const asideRef = useRef(null);
  const [activeSectionId, setActiveSectionId] = useState(() => {
    const hasMatchingSection = SETTINGS_MENU.some((section) => section.id === initialSectionId);
    return hasMatchingSection ? initialSectionId : SETTINGS_MENU[0]?.id ?? "account";
  });
  const [activeDrilldownId, setActiveDrilldownId] = useState(null);
  const [activeLevel, setActiveLevel] = useState(() => (initialSectionId ? "detail" : "menu"));
  const [settingsState, setSettingsState] = useState(() => {
    const baseState = buildInitialSettingsState();
    baseState["interface-language"] = supportedLocales.includes(locale) ? locale : "en";
    baseState["theme"] = uiTheme;
    baseState["font-size"] = uiFontSize;
    return baseState;
  });

  useParallelAsideScroll({ asideRef, scrollContainerRef });

  // Keep the local form map aligned when preferences are changed elsewhere in
  // the app, such as from persisted UI state during hydration.
  useEffect(() => {

    setSettingsState((prev) => ({
      ...prev,
      theme: uiTheme,
      "font-size": uiFontSize,
    }));
  }, [uiTheme, uiFontSize]);

  const menuItems = useMemo(
    () => SETTINGS_MENU.map((item) => ({ ...item, label: t(item.labelKey, {}, item.id) })),
    [t]
  );

  const activeSection = useMemo(
    () => menuItems.find((section) => section.id === activeSectionId) ?? menuItems[0],
    [activeSectionId, menuItems]
  );

  const activeSectionItems = useMemo(() => {
    const items = SETTINGS_BY_SECTION[activeSection?.id] ?? [];
    return items.map((item) => {
      const hydratedItem = hydrateItemLabel(t, item);
      return {
        ...hydratedItem,
        value: Object.prototype.hasOwnProperty.call(item, "value")
          ? item.value
          : settingsState[item.id],
      };
    });
  }, [activeSection?.id, settingsState, t]);

  const activeDrilldown = useMemo(() => {
    if (!activeDrilldownId) {
      return null;
    }

    const group = SETTINGS_DRILLDOWN[activeDrilldownId];
    if (!group) {
      return null;
    }

    return {
      ...group,
      title: t(group.titleKey, {}, group.id),
      controls: group.controls.map((control) => {
        const hydratedControl = hydrateItemLabel(t, control);
        return {
          ...hydratedControl,
          value: Object.prototype.hasOwnProperty.call(control, "value") ||
            Object.prototype.hasOwnProperty.call(control, "valueKey")
            ? hydratedControl.value
            : settingsState[control.id],
        };
      }),
    };
  }, [activeDrilldownId, settingsState, t]);

  // Preferences are not persisted by the backend in v0, so they are read-only
  // in real mode instead of toggling values that would be lost on reload.
  const arePreferencesEditable = isMockApiMode("settings");

  const { handleToggle, handleSelect } = useSettingsPreferences({
    setSettingsState,
    setLocale,
    setTheme,
    setFontSize,
    supportedLocales,
    settingsState,
  });

  const guardedHandleToggle = useCallback(
    (controlId) => {
      if (!arePreferencesEditable) {
        return;
      }

      handleToggle(controlId);
    },
    [arePreferencesEditable, handleToggle]
  );

  const guardedHandleSelect = useCallback(
    (controlId, value) => {
      if (!arePreferencesEditable) {
        return;
      }

      handleSelect(controlId, value);
    },
    [arePreferencesEditable, handleSelect]
  );

  const { handleSelectSection, handleBackToMenu } = useSettingsSectionState({
    setActiveSectionId,
    setActiveDrilldownId,
    setActiveLevel,
    onNavigatePath,
    buildSettingsPath,
  });

  const handleOpenDrilldown = (drilldownId) => {
    if (!SETTINGS_DRILLDOWN[drilldownId]) {
      return;
    }

    setActiveDrilldownId(drilldownId);
    setActiveLevel("drilldown");
  };

  const handleCloseDrilldown = () => {
    setActiveDrilldownId(null);
    setActiveLevel("detail");
  };

  return {
    refs: {
      scrollContainerRef,
      asideRef,
    },
    menuItems,
    activeSection,
    activeSectionItems,
    activeDrilldown,
    activeLevel,
    topExploreTrends: useTopExploreTrends(),
    featuredSources,
    featuredSourcesError,
    arePreferencesEditable,
    actions: {
      handleSelectSection,
      handleOpenDrilldown,
      handleCloseDrilldown,
      handleBackToMenu,
      handleToggle: guardedHandleToggle,
      handleSelect: guardedHandleSelect,
      handleNavigate: (destination) => onNavigateSection?.(destination),
      handleAddPost: () => onRequestAddPost?.(),
      handleLogout: () => onLogout?.(),
      handleAsideSearchSubmit: (query) => onSubmitGlobalSearch?.(query),
      handleOpenProfile: (source) => onOpenProfile?.(source),
    },
  };
}
