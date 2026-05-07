import { ViewStateScopeProvider } from "@/application/state/context/ViewStateScopeContext";
import { buildViewStateScopeValue } from "@/application/state/context/viewStateScope.helpers";
import usePageMemory from "./usePageMemory";

/**
 * Wraps a route subtree with restored page memory and view-state persistence.
 *
 * @param {object} props
 * @param {string} props.pageKey Logical page key used by the memory store.
 * @param {string} props.providerKey React key for resetting scoped providers.
 * @param {object} props.memoryOverride Optional memory value for route recovery.
 * @param {object} [props.scope={}] Additional scope values for the view.
 * @param {import("react").ReactNode} props.children Route subtree.
 * @returns {import("react").ReactElement} View-state scope provider.
 */
export default function PageViewStateScope({
  pageKey,
  providerKey,
  memoryOverride,
  scope = {},
  children,
}) {
  const { memory, remember } = usePageMemory(pageKey, {});
  const resolvedMemory = memoryOverride ?? memory;

  return (
    <ViewStateScopeProvider
      key={providerKey}
      value={buildViewStateScopeValue({
        ...scope,
        memory: resolvedMemory,
        onRememberState: remember,
      })}
    >
      {children}
    </ViewStateScopeProvider>
  );
}
