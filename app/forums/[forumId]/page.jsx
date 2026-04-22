"use client";

import ForumRoutePageShell from "../_ForumRoutePageShell";

export default function ForumDetailRoutePage(props) {
  return (
    <ForumRoutePageShell
      {...props}
      debugTag="forums-route-page"
      getPathname={({ normalizedForumRouteId }) =>
        normalizedForumRouteId ? `/forums/${normalizedForumRouteId}` : "/forums"
      }
    />
  );
}
