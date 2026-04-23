/**
 * @file Estado y persistencia de vista para la aplicación: createScopedPageRoute.
 *
 * Uso recomendado:
 * - rutas estándar con `component` estático (no render inline)
 * - `pageKey` conocido/nombre de ruta predecible
 * - `scope` fijo u opcional, no depende del `routeProps` más allá de `pageKey`/`providerKey`.
 * - no se necesita `memoryOverride` ni composición de providers extra en el mismo wrapper.
 *
 * Este helper envuelve el componente en un único `PageViewStateScope` y delega la
 * lógica de resultados de `providerKey` + `pageProps`.
 *
 * Evitar para casos donde la ruta necesita:
 * - `pageKey`, `providerKey` o `scope` resueltos dinámicamente por función.
 * - `memoryOverride` para forzar restauración específica.
 * - `render` con el fin de devolver ramas de UI distintas.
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
