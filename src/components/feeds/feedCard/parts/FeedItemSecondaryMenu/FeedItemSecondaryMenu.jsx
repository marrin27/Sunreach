import { useMemo, useState } from "react";
import { SecondaryOptionsMenu } from "../../../../menus/SecondaryOptionsMenu";
import { buildSecondaryMenuItems } from "@/components/menus/SecondaryOptionsMenu/secondaryMenuOptions";
import { useFeedback } from "@/components/feedback/context/FeedbackContext";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Builds and renders the secondary options menu for one feed card.
 *
 * This component owns temporary menu toggles such as mute/hide/subscribe and
 * appends forum-specific reporting or moderation actions when the caller allows
 * them.
 *
 * @param {object} props
 * @param {"news"|"opinion"} [props.type="news"] Feed entity type.
 * @param {object} props.item Author or feed item used for labels/actions.
 * @param {Function} props.onReportToForum Optional forum report callback.
 * @param {boolean} [props.canModerateForumContent=false] Whether moderation
 * actions are enabled.
 * @returns {import("react").ReactElement} Secondary options menu.
 */
export default function FeedItemSecondaryMenu({
  type = "news",
  item,
  onReportToForum,
  canModerateForumContent = false,
}) {
  const { t } = useI18n();
  const [isContentMuted, setIsContentMuted] = useState(false);
  const [isContentHidden, setIsContentHidden] = useState(false);
  const [isAuthorSubscribed, setIsAuthorSubscribed] = useState(false);
  const [isAuthorMuted, setIsAuthorMuted] = useState(false);
  const { showFeedback } = useFeedback();
  const contentLabel = type === "opinion" ? "opinión" : "noticia";
  const authorLabel = item?.displayName ?? item?.handle ?? "usuario";

  const menuItems = useMemo(() => {
    const customItems = [
      {
        id: `report-${type}`,
        icon: "fa-solid fa-flag",
        labelKey: "secondaryMenu.reportContent",
        labelParams: { contentLabel },
        label: t("secondaryMenu.reportContent", { contentLabel }, `Denunciar / reportar ${contentLabel}`),
        onClick: () => showFeedback?.({ message: "Reporte enviado para revisión." }),
      },
      ...(typeof onReportToForum === "function"
        ? [
            {
              id: `forum-report-${type}`,
              icon: "fa-solid fa-triangle-exclamation",
              labelKey: "secondaryMenu.reportForumViolation",
              label: t("secondaryMenu.reportForumViolation", {}, "Avisar infracción de normas del forum"),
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
              label: t("secondaryMenu.applyModeration", {}, "Aplicar medida de moderación"),
              onClick: () => showFeedback?.({ message: "Se abrió moderación para revisión." }),
            },
          ]
        : []),
    ];

    return [
      ...customItems,
      ...buildSecondaryMenuItems({ contentLabel, authorLabel, onClose: () => {} }).map((menuItem) => {
        if (menuItem.id === "mute-content") {
          return {
            ...menuItem,
            label: isContentMuted
              ? t("secondaryMenu.unmuteContent", { contentLabel }, `Dejar de silenciar ${contentLabel}`)
              : t(menuItem.labelKey, menuItem.labelParams ?? {}, menuItem.label ?? ""),
            onClick: () => setIsContentMuted((current) => !current),
          };
        }

        if (menuItem.id === "hide-content") {
          return {
            ...menuItem,
            label: isContentHidden
              ? t("secondaryMenu.showContent", { contentLabel }, `Volver a mostrar ${contentLabel}`)
              : t(menuItem.labelKey, menuItem.labelParams ?? {}, menuItem.label ?? ""),
            onClick: () => setIsContentHidden((current) => !current),
          };
        }

        if (menuItem.id === "subscribe-author") {
          return {
            ...menuItem,
            label: isAuthorSubscribed
              ? t("secondaryMenu.unsubscribeAuthor", { authorLabel }, `Dejar de suscribirse a ${authorLabel}`)
              : t(menuItem.labelKey, menuItem.labelParams ?? {}, menuItem.label ?? ""),
            onClick: () => setIsAuthorSubscribed((current) => !current),
          };
        }

        if (menuItem.id === "mute-author") {
          return {
            ...menuItem,
            label: isAuthorMuted
              ? t("secondaryMenu.unmuteAuthor", {}, "Dejar de silenciar usuario")
              : t(menuItem.labelKey, menuItem.labelParams ?? {}, menuItem.label ?? ""),
            onClick: () => setIsAuthorMuted((current) => !current),
          };
        }

        return {
          ...menuItem,
          onClick: () => showFeedback?.({ message: `${t(menuItem.labelKey, menuItem.labelParams ?? {}, menuItem.label ?? "")}.` }),
        };
      }),
    ];
  }, [
    authorLabel,
    canModerateForumContent,
    contentLabel,
    isAuthorMuted,
    isAuthorSubscribed,
    isContentHidden,
    isContentMuted,
    item,
    onReportToForum,
    showFeedback,
    t,
    type,
  ]);

  return <SecondaryOptionsMenu items={menuItems} buttonLabel={t("common.moreOptions", {}, "Más opciones")} />;
}
