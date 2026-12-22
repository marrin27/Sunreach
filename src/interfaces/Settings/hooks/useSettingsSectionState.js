import { useCallback } from "react";

/**
 * Owns Settings section navigation orchestration: selecting a section and
 * returning to the menu both combine local navigation state with route
 * updates.
 *
 * This is the single place where those two concerns meet for Settings. Pure
 * setting updates (local form map + global UI preferences) stay in the
 * controller's `updateSetting`, which is a domain-state + side-effect concern
 * rather than a navigation concern.
 *
 * @param {object} params
 * @param {Function} params.setActiveSectionId Active section setter.
 * @param {Function} params.setActiveDrilldownId Active drilldown setter.
 * @param {Function} params.setActiveLevel Active level setter.
 * @param {Function} params.onNavigatePath Path navigation callback.
 * @param {Function} params.buildSettingsPath Builds the route path for a section.
 * @returns {object} Section navigation handlers.
 */
export default function useSettingsSectionState({
  setActiveSectionId,
  setActiveDrilldownId,
  setActiveLevel,
  onNavigatePath,
  buildSettingsPath,
}) {
  const handleSelectSection = useCallback(
    (sectionId) => {
      if (!sectionId) return;
      setActiveDrilldownId(null);
      setActiveSectionId(sectionId);
      setActiveLevel("detail");
      onNavigatePath?.(buildSettingsPath(sectionId));
    },
    [buildSettingsPath, onNavigatePath, setActiveDrilldownId, setActiveSectionId, setActiveLevel]
  );

  const handleBackToMenu = useCallback(() => {
    setActiveDrilldownId(null);
    setActiveLevel("menu");
    onNavigatePath?.(buildSettingsPath());
  }, [buildSettingsPath, onNavigatePath, setActiveDrilldownId, setActiveLevel]);

  return {
    handleSelectSection,
    handleBackToMenu,
  };
}