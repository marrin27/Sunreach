"use client";

import ForumRoutePageShell from "../../../_ForumRoutePageShell";
import { FORUMS_PATH } from "@/app/next/routing/helpers/routePaths";
import { buildForumPath } from "@/app/next/routing/helpers/viewRouteHelpers";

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
