/**
 * @file Estado y persistencia de vista para la aplicación: DynamicScopedPageRoute.
 */
import PageViewStateScope from "./PageViewStateScope";

function resolveValue(value, routeProps) {
  return typeof value === "function" ? value(routeProps) : value;
}

export default function DynamicScopedPageRoute({
  pageKey,
  providerKey,
  scope = {},
  memoryOverride,
  routeProps = {},
  render,
}) {
  const resolvedPageKey = resolveValue(pageKey, routeProps);
  const resolvedProviderKey = resolveValue(providerKey, routeProps) ?? resolvedPageKey;
  const resolvedScope = resolveValue(scope, routeProps) ?? {};

  return (
    <PageViewStateScope
      pageKey={resolvedPageKey}
      providerKey={resolvedProviderKey}
      memoryOverride={memoryOverride}
      scope={resolvedScope}
    >
      {typeof render === "function"
        ? render({
            pageKey: resolvedPageKey,
            providerKey: resolvedProviderKey,
            routeProps,
            scope: resolvedScope,
          })
        : null}
    </PageViewStateScope>
  );
}
