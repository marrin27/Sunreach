/**
 * @file Ruta de aplicación para SettingsPage.
 */
import SettingsPage from "../../interfaces/Settings";
import ScopedPageRoute from "../state/createScopedPageRoute";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import useLegacyRouteHandoff from "../routes/useLegacyRouteHandoff";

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

export function SettingsPageRouteStandalone({ pathname = "/settings", section, onNavigatePath } = {}) {
  return (
    <SettingsPageRouteView
      pathname={pathname}
      section={section}
      onNavigatePath={onNavigatePath}
    />
  );
}

export default function SettingsPageRoute() {
  const location = useLocation();
  const navigate = useNavigate();
  const { section } = useParams();
  const { shouldRenderLegacy } = useLegacyRouteHandoff({
    pathname: location.pathname,
    search: location.search,
    enabled: location.pathname === "/settings" || (location.pathname.startsWith("/settings/") && Boolean(section)),
  });

  if (!shouldRenderLegacy) {
    return null;
  }

  return (
    <SettingsPageRouteView
      pathname={location.pathname}
      section={section}
      onNavigatePath={navigate}
    />
  );
}
