import { useClientParams, useClientSearchParams } from "@/application/routing/clientNavigation";
import BrowserRouteHost from "@/application/appShell/BrowserRouteHost";
import { resolveScopeContext } from "@/application/navigation/bridges/scope/scopedRouteUtils";
import { ProfileViewRouteStandalone } from "@/application/routes/ProfileRoute";
import NotFoundPage from "@/interfaces/NotFound";

/**
 * Connects a `/u/:handle` route segment to the Profile view.
 *
 * Resolves the route handle into scope context, forwards the `userId` query
 * param for backend lookups, and reports whether a `returnTo` query param is
 * present so `ProfilePage` can decide whether a back button makes sense.
 *
 * @param {Object} [props]
 * @param {boolean} [props.withTab=false] - Whether the route includes a `:tab` segment.
 * @returns {import("react").ReactElement}
 */
export default function ScopedProfileRoute({ withTab = false }) {
  const searchParams = useClientSearchParams();
  const params = useClientParams();

  const scopeContext =
    params.handle === "me"
      ? { scopeType: "profile", scopeSegment: "me", handle: "me" }
      : resolveScopeContext(params.handle, "profile");

  if (!scopeContext || scopeContext.scopeType !== "profile") {
    return (
      <BrowserRouteHost>
        <NotFoundPage />
      </BrowserRouteHost>
    );
  }

  return (
    <BrowserRouteHost>
      <ProfileViewRouteStandalone
        profileHandle={scopeContext.handle === "me" ? undefined : scopeContext.handle}
        profileUserId={searchParams.get("userId") ?? searchParams.get("me") ?? undefined}
        hasReturnPath={searchParams.has("returnTo")}
        initialActiveTab={withTab ? params.tab : "news"}
      />
    </BrowserRouteHost>
  );
}