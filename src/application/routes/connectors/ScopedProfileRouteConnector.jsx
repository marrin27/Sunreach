import { Navigate, useParams, useSearchParams } from "react-router-dom";
import BrowserRouteHost from "@/application/appShell/BrowserRouteHost";
import {
  resolveReservedScopePath,
  resolveReservedScopeTabPath,
  resolveScopeContext,
} from "@/application/routeBridges/scope/scopedRouteUtils";
import { ProfileViewRouteStandalone } from "@/application/routes/ProfileRoute";
import NotFoundPage from "@/interfaces/NotFound";

export default function ScopedProfileRoute({ withTab = false }) {
  const [searchParams] = useSearchParams();
  const params = useParams();
  const reservedPath = withTab
    ? resolveReservedScopeTabPath(params.scope, params.tab)
    : resolveReservedScopePath(params.scope);

  if (reservedPath) {
    return <Navigate to={reservedPath} replace />;
  }

  // Handle "/@me" as a special "my profile" placeholder when user data
  // hasn't loaded yet (e.g., during auth bootstrap). The Profile page will
  // show a "perfil no disponible" fallback with instructions to retry.
  const scopeContext =
    params.scope === "@me"
      ? { scopeType: "profile", scopeSegment: "@me", handle: "@me" }
      : resolveScopeContext(params.scope);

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
        profileHandle={scopeContext.handle === "@me" ? undefined : scopeContext.handle}
        profileUserId={
          scopeContext.handle === "@me"
            ? searchParams.get("userId") ?? searchParams.get("me") ?? undefined
            : searchParams.get("userId") ?? undefined
        }
        initialActiveTab={withTab ? params.tab : "news"}
      />
    </BrowserRouteHost>
  );
}
