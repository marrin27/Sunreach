import PageViewStateScope from "./PageViewStateScope";

export function createScopedPageRoute({
  component: RouteComponent,
  pageKey,
  providerKey,
  scope = {},
  getPageProps,
}) {
  function ScopedPageRoute(props) {
    const computedProviderKey =
      typeof providerKey === "function"
        ? providerKey()
        : providerKey ?? pageKey;

    const pageProps = typeof getPageProps === "function" ? getPageProps(props) : {};

    return (
      <PageViewStateScope
        pageKey={pageKey}
        providerKey={computedProviderKey}
        scope={scope}
      >
        <RouteComponent {...pageProps} {...props} />
      </PageViewStateScope>
    );
  }

  ScopedPageRoute.displayName = `ScopedPageRoute(${RouteComponent.displayName || RouteComponent.name || "Component"})`;

  return ScopedPageRoute;
}
