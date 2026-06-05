/**
 * @file Application route for SettingsPage.
 */
import SettingsPage from "@/interfaces/Settings";
import ScopedViewRoute from "@/application/state/ScopedViewRoute";
import { SETTINGS_PATH } from "@/application/navigation/paths";

export function SettingsViewRouteView({ pathname, section, onNavigatePath } = {}) {
  return (
    <ScopedViewRoute
      component={SettingsPage}
      pageKey="settings"
      providerKey={() => pathname}
      scope={{ routeKey: "settings", initialSectionId: section ?? null }}
      getPageProps={() => ({
        onNavigatePath,
      })}
    />
  );
}

export function SettingsViewRouteStandalone({ pathname = SETTINGS_PATH, section, onNavigatePath } = {}) {
  return (
    <SettingsViewRouteView
      pathname={pathname}
      section={section}
      onNavigatePath={onNavigatePath}
    />
  );
}

export default function SettingsRoute() {
  return <SettingsViewRouteStandalone />;
}
