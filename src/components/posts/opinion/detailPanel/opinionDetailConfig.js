import { avatarClasses, headerClasses } from "../../postPage/styles/postStyleContract";

/**
 * Builds the detail-panel adapter config used by opinion detail views.
 *
 * Opinions reuse the news detail panel shell, but disable or replace several
 * sections depending on whether the opinion is a poll, AMA, debate, or
 * stance-based contribution.
 *
 * @param {object} params
 * @param {string} params.panelTitle Detail panel title.
 * @param {import("react").ReactNode} params.statusRow Status metadata row.
 * @param {boolean} params.shouldUseStanceMode Whether comments use stance
 * filters/composer extras.
 * @param {boolean} params.isPoll Whether the opinion is a poll.
 * @param {boolean} params.isAma Whether the opinion is an AMA.
 * @param {Function|null} params.renderComposerExtras Composer extras renderer.
 * @param {object|null} params.replyModalProps Reply modal overrides.
 * @param {Function|null} params.renderAfterNews Renderer shown after the main
 * opinion content.
 * @param {object} params.contentComponentProps Extra content component props.
 * @returns {object} Detail-panel adapter config.
 */
export default function buildOpinionDetailConfig({
  panelTitle,
  statusRow,
  shouldUseStanceMode,
  isPoll,
  isAma,
  renderComposerExtras,
  replyModalProps,
  renderAfterNews,
  contentComponentProps,
}) {
  return {
    styles: { headerClasses, avatarClasses },
    mapItemToNews: (item) => item,
    getPanelProps: () => ({
      entityType: "opinion",
      title: panelTitle,
      backButtonAriaLabel: "Back to forum",
      allowContribution: !shouldUseStanceMode && !isPoll && !isAma,
      showReputation: false,
      hideConversation: isAma,
      showPageLabel: false,
      commentComposerExtras: shouldUseStanceMode ? renderComposerExtras : null,
      replyModalProps: shouldUseStanceMode ? replyModalProps : null,
      renderAfterNews,
      contentComponentProps: {
        showActions: true,
        showTone: false,
        showReputation: false,
        showPageCountTag: false,
        pageTagLabel: null,
        secondaryMeta: statusRow,
        ...contentComponentProps,
        mediaViewerProps: {
          DetailPanelComponent: null,
          detailPanelProps: {
            variant: "compact",
            hideHeader: true,
            useminiHeader: true,
          },
          ...(contentComponentProps?.mediaViewerProps ?? {}),
        },
      },
    }),
  };
}
