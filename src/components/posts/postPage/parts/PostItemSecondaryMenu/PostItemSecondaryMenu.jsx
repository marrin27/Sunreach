import { useMemo } from "react";
import { SecondaryOptionsMenu } from "../../../../menus/SecondaryOptionsMenu";
import { buildSecondaryMenuItems } from "@/components/menus/SecondaryOptionsMenu/secondaryMenuOptions";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Builds and renders the secondary options menu for one post card.
 *
 * None of the actions has a backend endpoint yet, so they are flagged
 * `pending` and the menu shows a pending-feature notice instead of simulating
 * the result. Forum reporting is the only real action and is appended when the
 * caller provides it.
 *
 * @param {object} props
 * @param {"news"|"opinion"} [props.type="news"] Post entity type.
 * @param {object} props.item Author or post item used for labels/actions.
 * @param {Function} props.onReportToForum Optional forum report callback.
 * @param {boolean} [props.canModerateForumContent=false] Whether moderation
 * actions are listed.
 * @returns {import("react").ReactElement} Secondary options menu.
 */
export default function PostItemSecondaryMenu({
  type = "news",
  item,
  onReportToForum,
  canModerateForumContent = false,
}) {
  const { t } = useI18n();
  const contentLabel = type === "opinion" ? "opinion" : "news";
  const authorLabel = item?.displayName ?? item?.handle ?? "user";

  const menuItems = useMemo(() => {
    const customItems = [
      {
        id: `report-${type}`,
        icon: "fa-solid fa-flag",
        labelKey: "secondaryMenu.reportContent",
        labelParams: { contentLabel },
        label: t("secondaryMenu.reportContent", { contentLabel }, `Report ${contentLabel}`),
        pending: true,
      },
      ...(typeof onReportToForum === "function"
        ? [
            {
              id: `forum-report-${type}`,
              icon: "fa-solid fa-triangle-exclamation",
              labelKey: "secondaryMenu.reportForumViolation",
              label: t("secondaryMenu.reportForumViolation", {}, "Report forum rules violation"),
              onClick: () => onReportToForum(item),
            },
          ]
        : []),
      ...(canModerateForumContent
        ? [
            {
              id: `moderate-${type}`,
              icon: "fa-solid fa-gavel",
              labelKey: "secondaryMenu.applyModeration",
              label: t("secondaryMenu.applyModeration", {}, "Apply moderation action"),
              pending: true,
            },
          ]
        : []),
    ];

    return [...customItems, ...buildSecondaryMenuItems({ contentLabel, authorLabel })];
  }, [authorLabel, canModerateForumContent, contentLabel, item, onReportToForum, t, type]);

  return <SecondaryOptionsMenu items={menuItems} buttonLabel={t("common.moreOptions", {}, "More options")} />;
}
