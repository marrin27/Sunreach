"use client";

import { LoginPageRouteStandalone } from "@/application/pages/LoginPageRoute";
import RoutePageShell from "@/application/routeShell/RoutePageShell";

function LoginRouteContent({ searchWithPrefix, replace }) {
  return (
    <LoginPageRouteStandalone
      search={searchWithPrefix}
      onNavigatePath={replace}
    />
  );
}

export default function LoginRoutePage() {
  return (
    <RoutePageShell withRouteHost={false}>
      {({ searchWithPrefix, replace }) => (
        <LoginRouteContent searchWithPrefix={searchWithPrefix} replace={replace} />
      )}
    </RoutePageShell>
  );
}
