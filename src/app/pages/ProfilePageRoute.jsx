import { useLocation, useParams } from "react-router-dom";
import ProfilePage from "../../interfaces/Profile";
import createScopedPageRoute from "../state/createScopedPageRoute";
import NotFoundPage from "../../interfaces/NotFound";

function logProfileRouteDebug() {}

function useProfileRouteConfig() {
  const { handle, tab } = useParams();
  const location = useLocation();
  const rawHandle = decodeURIComponent(handle ?? "");
  const decodedHandle = rawHandle.replace(/^@+/, "");
  const normalizedHandle = decodedHandle ? `@${decodedHandle}` : "@";
  const isValidProfileRoute = rawHandle.startsWith("@");

  logProfileRouteDebug("render", {
    handle,
    tab,
    rawHandle,
    normalizedHandle,
    isValidProfileRoute,
  });

  if (!isValidProfileRoute) {
    return {
      skipScope: true,
      children: <NotFoundPage />,
    };
  }

  const pageKey = `profile:${normalizedHandle}`;

  return {
    pageKey,
    readMemory: true,
    scope: ({ memory }) => ({
      routeKey: pageKey,
      initialActiveTab: tab ?? memory.activeTab,
    }),
    children: (
      <ProfilePage
        profileHandle={normalizedHandle}
        fallbackProfile={null}
        showProfileBackButton={location.state?.profileEntryPoint !== "sidebar-menu"}
      />
    ),
  };
}

const ProfilePageRoute = createScopedPageRoute({
  displayName: "ProfilePageRoute",
  useRouteConfig: useProfileRouteConfig,
});

export default ProfilePageRoute;
