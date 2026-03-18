import { useLocation, useParams } from "react-router-dom";
import ProfilePage from "../../interfaces/Profile";
import PageViewStateScope from "../state/PageViewStateScope";
import usePageMemory from "../state/usePageMemory";
import NotFoundPage from "../../interfaces/NotFound"; 

function logProfileRouteDebug() {}

export default function ProfilePageRoute() {
  const { handle, tab } = useParams();
  const location = useLocation();
  const rawHandle = decodeURIComponent(handle ?? "");
  const decodedHandle = rawHandle.replace(/^@+/, "");  
  const normalizedHandle = decodedHandle ? `@${decodedHandle}` : "@";
  const { memory } = usePageMemory(`profile:${normalizedHandle}`, {});

  logProfileRouteDebug("render", {
    handle,
    tab,
    rawHandle,
    normalizedHandle,
    isValidProfileRoute: rawHandle.startsWith("@"),
  });

  if (!rawHandle.startsWith("@")) {
    return <NotFoundPage />;
  }

  return (
    <PageViewStateScope
      pageKey={`profile:${normalizedHandle}`}
      scope={{
        routeKey: `profile:${normalizedHandle}`,
        initialActiveTab: tab ?? memory.activeTab,
      }}
    >
      <ProfilePage
        profileHandle={normalizedHandle}
        fallbackProfile={null}
        showProfileBackButton={location.state?.profileEntryPoint !== "sidebar-menu"}
      />
    </PageViewStateScope>
  );
}
