import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { buildProfilePath, getPathForSection } from "../router/routeHelpers";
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
    (handle) => {
      if (!handle) return;
      navigate(buildProfilePath(String(handle).replace(/^@+/, "")));
    },
    [navigate]
  );

  const openEntity = useCallback(
    ({ type, id, origin, routeContext, mediaId, mediaType, entitySnapshot }) =>
      openFeedEntity({ navigate, location, type, id, origin, routeContext, mediaId, mediaType, entitySnapshot }),
    [location, navigate]
  );

  return { navigate, location, goToSection, goToProfile, openEntity };
}
