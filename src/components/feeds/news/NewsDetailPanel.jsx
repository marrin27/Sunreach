import { useMemo } from "react";
import { useI18n } from "../../../shared/contexts/I18nContext";
import { createNewsCardConfig } from "./news.config";
import FeedDetailPanel from "../detailPanel/FeedDetailPanel";

export default function NewsDetailPanel({ news, disableRouteShell = true, ...props }) {
  const { t } = useI18n();
  const newsConfig = useMemo(() => createNewsCardConfig(t), [t]);
  return <FeedDetailPanel item={news} config={newsConfig} disableRouteShell={disableRouteShell} {...props} />;
}
