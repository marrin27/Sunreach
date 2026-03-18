import SiguiendoPage from "../../interfaces/Siguiendo";
import PageViewStateScope from "../state/PageViewStateScope";

export default function FollowingPageRoute() {
  return (
    <PageViewStateScope pageKey="following" scope={{ routeKey: "following" }}>
      <SiguiendoPage />
    </PageViewStateScope>
  );
}
