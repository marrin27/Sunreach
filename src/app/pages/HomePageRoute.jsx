/**
 * @file Ruta de aplicación para HomePage.
 */
import HomePage from "../../interfaces/Home";
import ScopedPageRoute from "../state/createScopedPageRoute";

export default function HomePageRoute() {
  return (
    <ScopedPageRoute
      component={HomePage}
      pageKey="home"
      scope={{
        routeKey: "home",
        initialSelectedNewsId: null,
        initialSelectedOpinionId: null,
      }}
    />
  );
}
