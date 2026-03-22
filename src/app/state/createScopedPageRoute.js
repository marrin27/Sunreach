/**
 * @file Estado y persistencia de vista para la aplicación: createScopedPageRoute.
 */
import PageViewStateScope from "./PageViewStateScope";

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
