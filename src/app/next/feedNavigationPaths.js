import { resolveSafeReturnPath } from "../../shared/navigation/nextNavigationContract";

export function resolveDetailBackPath({ nonMediaReturnTo, returnTo, fallbackPath = "/home" }) {
  return resolveSafeReturnPath(nonMediaReturnTo, resolveSafeReturnPath(returnTo, fallbackPath));
}

export function resolveDetailBackPathFromSearchParams(searchParams = null, fallbackPath = "/home") {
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
