"use client";

import ForumRoutePageShell from "../../../_ForumRoutePageShell";
import { FORUMS_PATH } from "@/application/routing/routePaths";
import { buildForumPath } from "@/application/routing/viewRouteHelpers";

export default function ForumDetailTabRoutePage(props) {
  return (
    <ForumRoutePageShell
      {...props}
      debugTag="forums-tab-route-page"
      getPathname={({ normalizedForumRouteId, routeParams }) => {
        const tab = routeParams?.tab;
        return normalizedForumRouteId && tab ? buildForumPath(normalizedForumRouteId, tab) : FORUMS_PATH;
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
