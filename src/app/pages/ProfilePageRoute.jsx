import { useLocation, useParams } from "react-router-dom";
import ProfilePage from "../../interfaces/Profile";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";
import NotFoundPage from "../../interfaces/NotFound"; 

export default function ProfilePageRoute() {
  const { handle, tab } = useParams();
  const location = useLocation();  
  const rawHandle = decodeURIComponent(handle ?? "");
  const decodedHandle = rawHandle.replace(/^@+/, "");  
  const normalizedHandle = decodedHandle ? `@${decodedHandle}` : "@";
  const { memory, remember } = usePageMemory(`profile:${normalizedHandle}`, {});

  if (!rawHandle.startsWith("@")) {
    return <NotFoundPage />;
  }

  return (
    <ViewStateScopeProvider
      key={location.pathname}
      value={{
        routeKey: `profile:${normalizedHandle}`,
        initialActiveTab: tab ?? memory.activeTab,
        ...memory,
        onRememberState: remember,
      }}
    >      
    <ProfilePage profileHandle={normalizedHandle} fallbackProfile={null} showProfileBackButton />
    </ViewStateScopeProvider>
  );
}
