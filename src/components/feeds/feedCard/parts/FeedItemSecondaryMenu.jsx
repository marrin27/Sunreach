import { useMemo, useState } from "react";
import { SecondaryOptionsMenu } from "../../../SecondaryOptionsMenu";
import { buildSecondaryMenuItems } from "../../../../shared/data/secondaryMenuOptions";
import { useFeedback } from "../../../../shared/contexts/FeedbackContext";

export default function FeedItemSecondaryMenu({
  type = "post",
  item,
  onReportToForum,
  canModerateForumContent = false,
}) {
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
        label: `Denunciar / reportar ${contentLabel}`,
        onClick: () => showFeedback?.({ message: "Reporte enviado para revisión." }),
      },
      ...(typeof onReportToForum === "function"
        ? [
            {
              id: `forum-report-${type}`,
              icon: "fa-solid fa-triangle-exclamation",
              label: "Avisar infracción de normas del foro",
              onClick: () => onReportToForum(item),
            },
          ]
        : []),
      ...(canModerateForumContent
        ? [
            {
              id: `moderate-${type}`,
              icon: "fa-solid fa-gavel",
              label: "Aplicar medida de moderación",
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
            label: isContentMuted ? `Dejar de silenciar ${contentLabel}` : menuItem.label,
            onClick: () => setIsContentMuted((current) => !current),
          };
        }

        if (menuItem.id === "hide-content") {
          return {
            ...menuItem,
            label: isContentHidden ? `Volver a mostrar ${contentLabel}` : menuItem.label,
            onClick: () => setIsContentHidden((current) => !current),
          };
        }

        if (menuItem.id === "subscribe-author") {
          return {
            ...menuItem,
            label: isAuthorSubscribed ? `Dejar de suscribirse a ${authorLabel}` : menuItem.label,
            onClick: () => setIsAuthorSubscribed((current) => !current),
          };
        }

        if (menuItem.id === "mute-author") {
          return {
            ...menuItem,
            label: isAuthorMuted ? "Dejar de silenciar usuario" : menuItem.label,
            onClick: () => setIsAuthorMuted((current) => !current),
          };
        }

        return {
          ...menuItem,
          onClick: () => showFeedback?.({ message: `${menuItem.label}.` }),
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
    type,
  ]);

  return <SecondaryOptionsMenu items={menuItems} buttonLabel="Más opciones" />;
}
