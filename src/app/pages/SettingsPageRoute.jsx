/**
 * @file Ruta de aplicación para SettingsPage.
 */
import SettingsPage from "../../interfaces/Settings";
import ScopedPageRoute from "../state/createScopedPageRoute";
import { useLocation, useParams } from "react-router-dom";

export default function SettingsPageRoute() {
  const location = useLocation();
  const { section } = useParams();

  return (
    <ScopedPageRoute
      component={SettingsPage}
      pageKey="settings"
      providerKey={() => location.pathname}
      scope={{ routeKey: "settings", initialSectionId: section ?? null }}
    />
  );
}
