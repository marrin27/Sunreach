import { Navigate, useParams, useSearchParams } from "react-router-dom";
import BrowserRouteHost from "@/application/appShell/BrowserRouteHost";
import { resolveReservedScopePath, resolveReservedScopeTabPath, resolveScopeContext } from "@/application/routeBridges/scope/scopedRouteUtils";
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

  const scopeContext = resolveScopeContext(params.scope);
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
        profileHandle={scopeContext.handle}
        profileUserId={searchParams.get("userId") ?? undefined}
        initialActiveTab={withTab ? params.tab : "news"}
      />
    </BrowserRouteHost>
  );
}
