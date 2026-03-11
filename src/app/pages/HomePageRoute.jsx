import HomePage from "../../interfaces/Home";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";

export default function HomePageRoute() {
  const { memory, remember } = usePageMemory("home", {});
  return (
    <ViewStateScopeProvider
      value={{
        routeKey: "home",
        ...memory,
        initialSelectedPostId: null,
        initialSelectedOpinionId: null,
        initialSelectedNewsId: null,
        onRememberState: remember,
      }}
    >
      <HomePage />
    </ViewStateScopeProvider>
  );
}
