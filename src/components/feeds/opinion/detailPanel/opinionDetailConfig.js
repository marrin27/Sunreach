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
    mapItemToNews: (item) => item,
    getPanelProps: () => ({
      entityType: "opinion",
      title: panelTitle,
      backButtonAriaLabel: "Volver al foro",
      allowDiscussion: !shouldUseStanceMode && !isPoll && !isAma,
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
            useMiniNewsHeader: true,
          },
          ...(contentComponentProps?.mediaViewerProps ?? {}),
        },
      },
    }),
  };
}
