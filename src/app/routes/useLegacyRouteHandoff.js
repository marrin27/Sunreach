import { useEffect, useMemo } from "react";
import { buildLegacyBridgePath, shouldBypassLegacyBridge } from "../../shared/navigation/nextNavigationContract";

export default function useLegacyRouteHandoff({ pathname = "", search = "", enabled = false }) {
  const bypassLegacyBridge = useMemo(() => shouldBypassLegacyBridge(search), [search]);

  useEffect(() => {
    if (!enabled || bypassLegacyBridge) return;
    if (typeof window === "undefined") return;

    const currentPath = `${pathname}${search ?? ""}`;
    window.location.assign(buildLegacyBridgePath(currentPath));
  }, [bypassLegacyBridge, enabled, pathname, search]);

  return {
    shouldRenderLegacy: !enabled || bypassLegacyBridge,
  };
}
