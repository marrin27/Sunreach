import { Navigate, useRoutes } from "react-router-dom";

export function useAppRoutes(routeElements) {
  return useRoutes([
    { path: "/", element: <Navigate to="/home" replace /> },
    { path: "/home", element: routeElements.home },
    { path: "/explorar", element: routeElements.explorar },
    { path: "/explorar/trend/:trendId", element: routeElements.trendDetail },
    { path: "/foros", element: routeElements.foros },
    { path: "/foros/:forumId", element: routeElements.foros },
    { path: "/siguiendo", element: routeElements.siguiendo },
    { path: "/historial", element: routeElements.historial },
    { path: "/notificaciones", element: routeElements.notificaciones },
    { path: "/listas", element: routeElements.listas },
    { path: "/listas/:listId", element: routeElements.listas },
    { path: "/perfil/:handle", element: routeElements.perfil },
    { path: "/perfil/:handle/:tab", element: routeElements.perfil },
    { path: "/post/:postId", element: routeElements.home },
    { path: "/opinion/:opinionId", element: routeElements.foros },
    { path: "*", element: <Navigate to="/home" replace /> },
  ]);
}
