import SiguiendoPage from "../../interfaces/Siguiendo";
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
