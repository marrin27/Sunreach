"use client";

import ForumRoutePageShell from "../_ForumRoutePageShell";
import { FORUMS_PATH } from "@/application/routing/routePaths";
import { buildForumPath } from "@/application/routing/viewRouteHelpers";

export default function ForumDetailRoutePage(props) {
  return (
    <ForumRoutePageShell
      {...props}
      debugTag="forums-route-page"
      getPathname={({ normalizedForumRouteId }) =>
        normalizedForumRouteId ? buildForumPath(normalizedForumRouteId) : FORUMS_PATH
      }
    />
  );
}
