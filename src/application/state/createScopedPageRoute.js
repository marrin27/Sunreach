import PageViewStateScope from "./PageViewStateScope";

/**
 * Wraps a static route component with page-memory view-state scope.
 *
 * Use this helper for routes with a stable page key and a single component
 * branch. Dynamic routes that compute keys or render different inner trees
 * should use `DynamicScopedPageRoute` instead.
 *
 * @param {object} props
 * @param {Function} props.component Route component to render.
 * @param {string} props.pageKey Stable page-memory key.
 * @param {string|Function} props.providerKey Optional provider key or resolver.
 * @param {object} [props.scope={}] Static scope values for the route.
 * @param {Function} props.getPageProps Optional route-props mapper.
 * @param {object} [props.routeProps={}] Props supplied by the app router.
 * @returns {import("react").ReactElement} Scoped route component.
 */
export default function ScopedPageRoute({
  component: RouteComponent,
  pageKey,
  providerKey,
  scope = {},
  getPageProps,
  routeProps = {},
}) {
  const computedProviderKey =
    typeof providerKey === "function"
      ? providerKey(routeProps)
      : providerKey ?? pageKey;

  const pageProps = typeof getPageProps === "function" ? getPageProps(routeProps) : {};

  return (
    <PageViewStateScope
      pageKey={pageKey}
      providerKey={computedProviderKey}
      scope={scope}
    >
      <RouteComponent {...pageProps} {...routeProps} />
    </PageViewStateScope>
  );
}
