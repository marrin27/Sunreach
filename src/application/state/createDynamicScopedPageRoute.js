import PageViewStateScope from "./PageViewStateScope";

/**
 * Resolves a static value or route-props resolver.
 *
 * @param {unknown|Function} value Static value or resolver function.
 * @param {object} routeProps Current route props.
 * @returns {unknown} Resolved value.
 */
function resolveValue(value, routeProps) {
  return typeof value === "function" ? value(routeProps) : value;
}

/**
 * Wraps a dynamic route render tree with page-memory view-state scope.
 *
 * Use this helper when page key, provider key, scope, or inner UI branch must be
 * resolved from route props. Static route components should use
 * `ScopedPageRoute` to keep the route wrapper simpler.
 *
 * @param {object} props
 * @param {string|Function} props.pageKey Page-memory key or resolver.
 * @param {string|Function} props.providerKey Provider key or resolver.
 * @param {object|Function} [props.scope={}] Scope object or resolver.
 * @param {object} props.memoryOverride Optional memory value for route recovery.
 * @param {object} [props.routeProps={}] Props supplied by the app router.
 * @param {Function} props.render Inner route tree renderer.
 * @returns {import("react").ReactElement} Dynamic scoped route.
 */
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
