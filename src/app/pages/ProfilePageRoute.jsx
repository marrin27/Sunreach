import { useLocation, useParams } from "react-router-dom";
import ProfilePage from "../../interfaces/Profile";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";
import { buildViewStateScopeValue } from "../../shared/contexts/viewStateScope.helpers";
import NotFoundPage from "../../interfaces/NotFound"; 

function logProfileRouteDebug() {}

export default function ProfilePageRoute() {
  const { handle, tab } = useParams();
  const location = useLocation();
  const rawHandle = decodeURIComponent(handle ?? "");
  const decodedHandle = rawHandle.replace(/^@+/, "");  
  const normalizedHandle = decodedHandle ? `@${decodedHandle}` : "@";
  const { memory, remember } = usePageMemory(`profile:${normalizedHandle}`, {});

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
    <ViewStateScopeProvider
      value={buildViewStateScopeValue({
        routeKey: `profile:${normalizedHandle}`,
        memory,
        initialActiveTab: tab ?? memory.activeTab,
        onRememberState: remember,
      })}
    >      
    <ProfilePage
      profileHandle={normalizedHandle}
      fallbackProfile={null}
      showProfileBackButton={location.state?.profileEntryPoint !== "sidebar-menu"}
    />
    </ViewStateScopeProvider>
  );
}
