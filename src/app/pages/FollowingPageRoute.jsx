import SiguiendoPage from "../../interfaces/Siguiendo";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";

export default function FollowingPageRoute() {
  const { memory, remember } = usePageMemory("following", {});
  return (
    <ViewStateScopeProvider value={{ routeKey: "following", ...memory, onRememberState: remember }}>
      <SiguiendoPage />
    </ViewStateScopeProvider>
  );
}
