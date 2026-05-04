import { useMemo } from "react";
import { useI18n } from "../../../contexts/I18nContext";
import { createNewsCardConfig } from "./newsFeedAdapter";
import FeedDetailPanel from "../detailPanel/FeedDetailPanel";

export default function NewsDetailPanel({ news, disableRouteShell = true, ...props }) {
  const { t } = useI18n();
  const newsConfig = useMemo(() => createNewsCardConfig(t), [t]);
  return <FeedDetailPanel item={news} config={newsConfig} disableRouteShell={disableRouteShell} {...props} />;
}
