/**
 * @file Ruta de aplicación para TrendPage.
 */
import { useLocation, useNavigate, useParams } from "react-router-dom";
import TrendDetailPage from "../../interfaces/Explore/TrendDetail";
import ScopedPageRoute from "../state/createScopedPageRoute";

export default function TrendPageRoute() {
  const navigate = useNavigate();
  const location = useLocation();
  const { trendId } = useParams();

  const handleCloseTrend = () => {
    const restoreSnapshot = location.state?.exploreSnapshot ?? null;

    navigate("/explore", {
      state: {
        restoreSnapshot,
      },
    });
  };

  return (
    <ScopedPageRoute
      component={TrendDetailPage}
      pageKey={`trend:${trendId}`}
      scope={{ routeKey: `trend:${trendId}` }}
      getPageProps={() => ({
        trendId,
        onCloseTrend: handleCloseTrend,
      })}
    />
  );
}
