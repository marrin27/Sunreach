/**
 * @file Ruta de aplicación para SettingsPage.
 */
import SettingsPage from "../../interfaces/Settings";
import ScopedPageRoute from "../state/createScopedPageRoute";

export default function SettingsPageRoute() {
  return (
    <ScopedPageRoute
      component={SettingsPage}
      pageKey="settings"
      scope={{ routeKey: "settings" }}
    />
  );
}
