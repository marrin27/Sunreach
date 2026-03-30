import { useMemo, useRef, useState } from "react";

import { useAppShell } from "../../../shared/contexts/AppShellContext";
import useParallelAsideScroll from "../../../shared/utils/useParallelAsideScroll";
import {
  SETTINGS_FEATURED_SOURCES,
  SETTINGS_SECTIONS,
  SETTINGS_TRENDS,
} from "../feature-data/settings.data";

function buildInitialSettingsState() {
  return SETTINGS_SECTIONS.reduce((acc, section) => {
    section.items.forEach((item) => {
      acc[item.id] = item.defaultValue;
    });

    return acc;
  }, {});
}

export default function useSettingsController() {
  const { onNavigateSection, onRequestAddNews, onLogout, onSubmitGlobalSearch, onOpenProfile } =
    useAppShell();

  const scrollContainerRef = useRef(null);
  const asideRef = useRef(null);
  const [settingsState, setSettingsState] = useState(() => buildInitialSettingsState());

  useParallelAsideScroll({ asideRef, scrollContainerRef });

  const sections = useMemo(
    () =>
      SETTINGS_SECTIONS.map((section) => ({
        ...section,
        items: section.items.map((item) => ({
          ...item,
          value: settingsState[item.id],
        })),
      })),
    [settingsState]
  );

  const updateSetting = (settingId, value) => {
    setSettingsState((previous) => {
      if (!(settingId in previous)) {
        return previous;
      }

      return {
        ...previous,
        [settingId]: value,
      };
    });
  };

  const handleToggle = (settingId) => {
    updateSetting(settingId, !settingsState[settingId]);
  };

  const handleSelect = (settingId, value) => {
    updateSetting(settingId, value);
  };

  const handleNavigate = (destination) => {
    onNavigateSection?.(destination);
  };

  const handleAddNews = () => {
    onRequestAddNews?.();
  };

  const handleFeaturedSourceClick = (source) => {
    if (!source) return;
    onOpenProfile?.(source);
  };

  return {
    sections,
    refs: {
      scrollContainerRef,
      asideRef,
    },
    topExploreTrends: SETTINGS_TRENDS,
    featuredSources: SETTINGS_FEATURED_SOURCES,
    actions: {
      handleToggle,
      handleSelect,
      handleNavigate,
      handleAddNews,
      handleLogout: () => onLogout?.(),
      handleAsideSearchSubmit: (query) => onSubmitGlobalSearch?.(query),
      handleFeaturedSourceClick,
    },
  };
}
