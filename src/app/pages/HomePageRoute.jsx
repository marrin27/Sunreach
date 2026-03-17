import HomePage from "../../interfaces/Home";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";
import { buildViewStateScopeValue } from "../../shared/contexts/viewStateScope.helpers";

export default function HomePageRoute() {
  const { memory, remember } = usePageMemory("home", {});
  return (
    <ViewStateScopeProvider
      value={buildViewStateScopeValue({
        routeKey: "home",
        memory,
        initialSelectedPostId: null,
        initialSelectedOpinionId: null,
        initialSelectedNewsId: null,
        onRememberState: remember,
      })}
    >
      <HomePage />
    </ViewStateScopeProvider>
  );
}
