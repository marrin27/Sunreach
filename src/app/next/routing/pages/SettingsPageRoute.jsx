/**
 * @file Ruta de aplicación para SettingsPage.
 */
import SettingsPage from "../../../../interfaces/Settings";
import ScopedPageRoute from "../state/createScopedPageRoute";
import { SETTINGS_PATH } from "../helpers/routePaths";

export function SettingsPageRouteView({ pathname, section, onNavigatePath } = {}) {
  return (
    <ScopedPageRoute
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

export function SettingsPageRouteStandalone({ pathname = SETTINGS_PATH, section, onNavigatePath } = {}) {
  return (
    <SettingsPageRouteView
      pathname={pathname}
      section={section}
      onNavigatePath={onNavigatePath}
    />
  );
}

export default function SettingsPageRoute() {
  return <SettingsPageRouteStandalone />;
}
