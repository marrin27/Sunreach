import { useCallback } from "react";

export default function useFeedRouteBridge() {
  const noop = useCallback(() => {}, []);

  return {
    routeMediaId: null,
    captureRouteBeforeMediaOpen: noop,
    handleMediaViewerRouteChange: noop,
    handleMediaViewerRouteClose: noop,
  };
}
