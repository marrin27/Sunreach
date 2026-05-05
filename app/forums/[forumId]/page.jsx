"use client";

import ForumRoutePageShell from "../_ForumRoutePageShell";
import { FORUMS_PATH } from "@/application/navigation/paths";
import { buildForumPath } from "@/application/navigation/viewPaths";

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
