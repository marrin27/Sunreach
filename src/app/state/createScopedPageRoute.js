import PageViewStateScope from "./PageViewStateScope";
import usePageMemory from "./usePageMemory";

const EMPTY_SCOPE = {};

function mergeMemorySources(baseMemory, memoryOverride) {
  if (!memoryOverride || typeof memoryOverride !== "object") {
    return baseMemory;
  }

  return {
    ...baseMemory,
    ...memoryOverride,
  };
}

export default function createScopedPageRoute({
  displayName,
  useRouteConfig,
}) {
  function ScopedPageRoute(props) {
    const routeConfig = useRouteConfig(props) ?? {};
    const {
      children,
      page,
      pageKey,
      providerKey,
      memoryOverride,
      scope,
      readMemory = false,
      skipScope = false,
    } = routeConfig;

    const { memory } = usePageMemory(pageKey, EMPTY_SCOPE, {
      enabled: Boolean(pageKey) && readMemory,
    });

    const resolvedMemory = readMemory
      ? mergeMemorySources(memory, memoryOverride)
      : memoryOverride;

    if (skipScope) {
      return children ?? page ?? null;
    }

    return (
      <PageViewStateScope
        pageKey={pageKey}
        providerKey={providerKey}
        memoryOverride={resolvedMemory}
        scope={typeof scope === "function" ? scope({ memory: resolvedMemory ?? EMPTY_SCOPE }) : (scope ?? EMPTY_SCOPE)}
      >
        {children ?? page ?? null}
      </PageViewStateScope>
    );
  }

  ScopedPageRoute.displayName = displayName ?? "ScopedPageRoute";

  return ScopedPageRoute;
}
