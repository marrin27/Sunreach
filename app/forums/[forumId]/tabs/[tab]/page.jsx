"use client";

import ForumRoutePageShell from "../../../_ForumRoutePageShell";

export default function ForumDetailTabRoutePage(props) {
  return (
    <ForumRoutePageShell
      {...props}
      debugTag="forums-tab-route-page"
      getPathname={({ normalizedForumRouteId, routeParams }) => {
        const tab = routeParams?.tab;
        return normalizedForumRouteId && tab ? `/forums/${normalizedForumRouteId}/tabs/${tab}` : "/forums";
      }}
      getStandaloneProps={({ routeParams }) => ({
        forumTab: routeParams?.tab,
      })}
      getRedirectPayload={({ routeParams }) => ({
        tab: routeParams?.tab ?? null,
      })}
    />
  );
}
