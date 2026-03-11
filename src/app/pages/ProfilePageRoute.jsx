import { useParams } from "react-router-dom";
import ProfilePage from "../../interfaces/Profile";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";

export default function ProfilePageRoute() {
  const { handle, tab } = useParams();
  const normalizedHandle = handle?.startsWith("@") ? handle : `@${handle}`;
  const { memory, remember } = usePageMemory(`profile:${normalizedHandle}`, {});

  return (
    <ViewStateScopeProvider value={{ routeKey: `profile:${normalizedHandle}`, initialActiveTab: tab ?? memory.activeTab, ...memory, onRememberState: remember }}>
      <ProfilePage profileHandle={normalizedHandle} fallbackProfile={null} showProfileBackButton />
    </ViewStateScopeProvider>
  );
}
