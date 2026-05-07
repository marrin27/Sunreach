import { useMemo } from "react";
import { useI18n } from "../../../contexts/I18nContext";
import { createNewsCardConfig } from "./newsFeedAdapter";
import FeedDetailPanel from "../detailPanel/FeedDetailPanel";

/**
 * News-specific adapter for the shared feed detail panel.
 *
 * The default detail usage is embedded (`disableRouteShell=true`) because most
 * callers already own their route shell and only need the detail content.
 *
 * @param {Object} props
 * @param {Object} props.news Canonical news entity.
 * @param {boolean} [props.disableRouteShell=true] Whether to skip the standalone route shell.
 * @returns {JSX.Element}
 */
export default function NewsDetailPanel({ news, disableRouteShell = true, ...props }) {
  const { t } = useI18n();
  const newsConfig = useMemo(() => createNewsCardConfig(t), [t]);
  return <FeedDetailPanel item={news} config={newsConfig} disableRouteShell={disableRouteShell} {...props} />;
}
