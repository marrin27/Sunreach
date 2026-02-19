export const postDetailConfig = {
  mapItemToPost: (item) => item,
  getPanelProps: () => ({
    title: "Noticia",
    backButtonAriaLabel: "Volver a la vista anterior",
  }),
};

export const buildOpinionDetailConfig = ({
  panelTitle,
  statusRow,
  shouldUseStanceMode,
  isPoll,
  isAma,
  renderComposerExtras,
  replyModalProps,
  renderAfterPost,
  postComponentProps,
}) => ({
  mapItemToPost: (item) => item,
  getPanelProps: () => ({
    title: panelTitle,
    backButtonAriaLabel: "Volver al foro",
    allowDiscussion: !shouldUseStanceMode && !isPoll && !isAma,
    showReputation: false,
    hideConversation: isAma,
    showPageLabel: false,
    commentComposerExtras: shouldUseStanceMode ? renderComposerExtras : null,
    replyModalProps: shouldUseStanceMode ? replyModalProps : null,
    renderAfterPost,
    postComponentProps: {
      showActions: true,
      showTone: false,
      showReputation: false,
      showPageCountTag: false,
      pageTagLabel: null,
      secondaryMeta: statusRow,
      ...postComponentProps,
      mediaViewerProps: {
        DetailPanelComponent: null,
        detailPanelProps: {
          variant: "compact",
          hideHeader: true,
          useMiniPostHeader: true,
        },
        ...(postComponentProps?.mediaViewerProps ?? {}),
      },
    },
  }),
});
