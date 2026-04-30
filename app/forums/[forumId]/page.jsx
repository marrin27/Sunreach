"use client";

import ForumRoutePageShell from "../_ForumRoutePageShell";
import { FORUMS_PATH } from "@/app/next/routing/helpers/routePaths";
import { buildForumPath } from "@/app/next/routing/helpers/viewRouteHelpers";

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
