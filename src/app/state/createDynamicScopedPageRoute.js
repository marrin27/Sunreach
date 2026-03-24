/**
 * @file Estado y persistencia de vista para la aplicación: DynamicScopedPageRoute.
 *
 * Uso recomendado:
 * - rutas con parámetros dinámicos o rutas donde `pageKey`/`scope` se calculan desde `routeProps`.
 * - casos que requieren `memoryOverride` para restauración/recuperación explicita de estado.
 * - composición de providers y/o UI condicional a través de `render`.
 * - rutas con branching de pantalla (e.g. `FeedEntityRoute` elige `FeedDetailPanel` vs `OpinionDetailPanel`).
 *
 * Esta API introduce una frontera real respecto a `createScopedPageRoute`:
 * 1. `pageKey`, `providerKey`, `scope` pueden ser funciones con `routeProps`.
 * 2. permite `memoryOverride`.
 * 3. renderiza un árbol interno a través de `render` (separando la lógica de scope de UI final).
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
