import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAppShell } from "../../../shared/contexts/AppShellContext";
import useParallelAsideScroll from "../../../shared/utils/useParallelAsideScroll";
import { useViewStateScope } from "../../../shared/contexts/ViewStateScopeContext";
import { buildSettingsPath } from "../../../app/routes/viewRouteHelpers";
import {
  SETTINGS_BY_SECTION,
  SETTINGS_DRILLDOWN,
  SETTINGS_FEATURED_SOURCES,
  SETTINGS_MENU,
  SETTINGS_TRENDS,
} from "../feature-data/settings.data";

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

export default function useSettingsController() {
  const navigate = useNavigate();
  const viewStateScope = useViewStateScope();
  const initialSectionId = viewStateScope?.initialSectionId ?? null;
  const { onNavigateSection, onRequestAddNews, onLogout, onSubmitGlobalSearch, onOpenProfile } =
    useAppShell();

  const scrollContainerRef = useRef(null);
  const asideRef = useRef(null);
  const [activeSectionId, setActiveSectionId] = useState(() => {
    const hasMatchingSection = SETTINGS_MENU.some((section) => section.id === initialSectionId);
    return hasMatchingSection ? initialSectionId : SETTINGS_MENU[0]?.id ?? "account";
  });
  const [activeDrilldownId, setActiveDrilldownId] = useState(null);
  const [activeLevel, setActiveLevel] = useState(() => (initialSectionId ? "detail" : "menu"));
  const [settingsState, setSettingsState] = useState(() => buildInitialSettingsState());

  useParallelAsideScroll({ asideRef, scrollContainerRef });

  const activeSection = useMemo(
    () => SETTINGS_MENU.find((section) => section.id === activeSectionId) ?? SETTINGS_MENU[0],
    [activeSectionId]
  );

  const activeSectionItems = useMemo(() => {
    const items = SETTINGS_BY_SECTION[activeSection?.id] ?? [];
    return items.map((item) => ({
      ...item,
      value: Object.prototype.hasOwnProperty.call(item, "value")
        ? item.value
        : settingsState[item.id],
    }));
  }, [activeSection?.id, settingsState]);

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
      controls: group.controls.map((control) => ({
        ...control,
        value: settingsState[control.id],
      })),
    };
  }, [activeDrilldownId, settingsState]);

  const updateSetting = (settingId, value) => {
    setSettingsState((previous) => {
      if (!Object.prototype.hasOwnProperty.call(previous, settingId)) {
        return previous;
      }

      return {
        ...previous,
        [settingId]: value,
      };
    });
  };

  const handleSelectSection = (sectionId) => {
    if (!sectionId) return;
    setActiveDrilldownId(null);
    setActiveSectionId(sectionId);
    setActiveLevel("detail");
    navigate(buildSettingsPath(sectionId));
  };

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

  const handleBackToMenu = () => {
    setActiveDrilldownId(null);
    setActiveLevel("menu");
    navigate(buildSettingsPath());
  };

  const handleToggle = (settingId) => {
    updateSetting(settingId, !settingsState[settingId]);
  };

  const handleSelect = (settingId, value) => {
    updateSetting(settingId, value);
  };

  return {
    refs: {
      scrollContainerRef,
      asideRef,
    },
    menuItems: SETTINGS_MENU,
    activeSection,
    activeSectionItems,
    activeDrilldown,
    activeLevel,
    topExploreTrends: SETTINGS_TRENDS,
    featuredSources: SETTINGS_FEATURED_SOURCES,
    actions: {
      handleSelectSection,
      handleOpenDrilldown,
      handleCloseDrilldown,
      handleBackToMenu,
      handleToggle,
      handleSelect,
      handleNavigate: (destination) => onNavigateSection?.(destination),
      handleAddNews: () => onRequestAddNews?.(),
      handleLogout: () => onLogout?.(),
      handleAsideSearchSubmit: (query) => onSubmitGlobalSearch?.(query),
      handleFeaturedSourceClick: (source) => onOpenProfile?.(source),
    },
  };
}
