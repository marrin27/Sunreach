/**
 * @file Helper de navegación de aplicación: useNavigateTo.
 */
import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { buildProfilePath, getPathForSection } from "../routes/viewRouteHelpers";
import openFeedEntity from "./openFeedEntity";

export default function useNavigateTo() {
  const navigate = useNavigate();
  const location = useLocation();

  const goToSection = useCallback(
    (section) => {
      navigate(getPathForSection(section));
    },
    [navigate]
  );

  const goToProfile = useCallback(
    (handle, options = undefined) => {
      if (!handle) return;
      navigate(buildProfilePath(String(handle).replace(/^@+/, "")), options);
    },
    [navigate]
  );

  const openEntity = useCallback(
    ({ type, id, entity, origin, routeContext, mediaId, mediaType }) =>
      openFeedEntity({ navigate, location, type, id, entity, origin, routeContext, mediaId, mediaType }),
    [location, navigate]
  );

  return { navigate, location, goToSection, goToProfile, openEntity };
}
