/**
 * @file Ruta de aplicación para FollowingPage.
 */
import SiguiendoPage from "../../interfaces/Following";
import ScopedPageRoute from "../state/createScopedPageRoute";

export default function FollowingPageRoute() {
  return (
    <ScopedPageRoute
      component={SiguiendoPage}
      pageKey="following"
      scope={{ routeKey: "following" }}
    />
  );
}
