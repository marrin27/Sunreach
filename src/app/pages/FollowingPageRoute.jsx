import SiguiendoPage from "../../interfaces/Siguiendo";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";
import { buildViewStateScopeValue } from "../../shared/contexts/viewStateScope.helpers";

export default function FollowingPageRoute() {
  const { memory, remember } = usePageMemory("following", {});
  return (
    <ViewStateScopeProvider value={buildViewStateScopeValue({ routeKey: "following", memory, onRememberState: remember })}>
      <SiguiendoPage />
    </ViewStateScopeProvider>
  );
}
