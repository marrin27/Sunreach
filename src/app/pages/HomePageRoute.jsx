import HomePage from "../../interfaces/Home";
import PageViewStateScope from "../state/PageViewStateScope";

export default function HomePageRoute() {
  return (
    <PageViewStateScope
      pageKey="home"
      scope={{
        routeKey: "home",
        initialSelectedPostId: null,
        initialSelectedOpinionId: null,
        initialSelectedNewsId: null,
      }}
    >
      <HomePage />
    </PageViewStateScope>
  );
}
