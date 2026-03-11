import { useParams } from "react-router-dom";
import ProfilePage from "../../interfaces/Profile";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";

export default function ProfilePageRoute() {
  const { handle } = useParams();
  const decodedHandle = decodeURIComponent(handle ?? "").replace(/^@+/, "");
  const normalizedHandle = decodedHandle ? `@${decodedHandle}` : "@";
  const { memory, remember } = usePageMemory(`profile:${normalizedHandle}`, {});

  return (
    <ViewStateScopeProvider value={{ routeKey: `profile:${normalizedHandle}`, initialActiveTab: memory.activeTab, ...memory, onRememberState: remember }}>
      <ProfilePage profileHandle={normalizedHandle} fallbackProfile={null} showProfileBackButton />
    </ViewStateScopeProvider>
  );
}
