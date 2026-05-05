import { resolveSafeReturnPath } from "@/application/navigation/query";
import { ROUTE_PATHS } from "@/application/navigation/paths";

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
