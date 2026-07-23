import {useParams, useSearchParams } from "react-router-dom";
import BrowserRouteHost from "@/application/appShell/BrowserRouteHost";
import { resolveScopeContext } from "@/application/routeBridges/scope/scopedRouteUtils";
import { ProfileViewRouteStandalone } from "@/application/routes/ProfileRoute";
import NotFoundPage from "@/interfaces/NotFound";

export default function ScopedProfileRoute({ withTab = false }) {
  const [searchParams] = useSearchParams();
  const params = useParams();

  // "/u/@me" acts as a "my profile" placeholder when user data hasn't loaded
  // yet (e.g., during auth bootstrap). The Profile page shows a fallback with
  // instructions to retry.
  const scopeContext =
    params.handle === "@me"
      ? { scopeType: "profile", scopeSegment: "@me", handle: "@me" }
      : resolveScopeContext(params.handle);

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