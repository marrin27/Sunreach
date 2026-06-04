import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import BrowserRouteHost from "@/application/routeShell/BrowserRouteHost";

export default function BrowserRoutePageShell({ children, withRouteHost = true }) {
  const location = useLocation();
  const navigate = useNavigate();
  const search = location.search.replace(/^\?/, "");
  const searchWithPrefix = search ? `?${search}` : "";
  const searchParams = useMemo(() => new URLSearchParams(search), [search]);

  const content = children({
    location,
    searchParams,
    search,
    searchWithPrefix,
    push: (targetPath) => navigate(targetPath),
    replace: (targetPath) => navigate(targetPath, { replace: true }),
  });

  if (!withRouteHost) {
    return content;
  }

  return <BrowserRouteHost>{content}</BrowserRouteHost>;
}
