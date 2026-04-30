/**
 * @file Estado y persistencia de vista para la aplicación: PageViewStateScope.
 */
import { ViewStateScopeProvider } from "../../../../contexts/ViewStateScopeContext";
import { buildViewStateScopeValue } from "../../../../contexts/viewStateScope.helpers.js";
import usePageMemory from "../../../../state/usePageMemory";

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
