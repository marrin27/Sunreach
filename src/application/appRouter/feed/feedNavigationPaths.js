import { resolveSafeReturnPath } from "@/application/routing/nextNavigationContract";
import { ROUTE_PATHS } from "@/application/routing/routePaths";

export function resolveDetailBackPath({ nonMediaReturnTo, returnTo, fallbackPath = ROUTE_PATHS.home }) {
  return resolveSafeReturnPath(nonMediaReturnTo, resolveSafeReturnPath(returnTo, fallbackPath));
}

export function resolveDetailBackPathFromSearchParams(searchParams = null, fallbackPath = ROUTE_PATHS.home) {
  return resolveDetailBackPath({
    nonMediaReturnTo: searchParams?.nonMediaReturnTo,
    returnTo: searchParams?.returnTo,
    fallbackPath,
  });
}

export function resolveNonMediaReturnTo(searchParams = null) {
  if (!searchParams || typeof searchParams !== "object") {
    return null;
  }

  return searchParams.nonMediaReturnTo ?? searchParams.returnTo ?? null;
}
