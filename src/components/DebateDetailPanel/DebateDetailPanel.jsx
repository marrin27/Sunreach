import { useMemo } from "react";

import styles from "./DebateDetailPanel.module.css";
import { PostDetailPanel } from "../PostDetailPanel";
import { buildInitials } from "./DebateDetailPanel.data";

export default function DebateDetailPanel({
  debate,
  onBack,
  onOpenProfile,
  visibilityRootRef,
  hideHeader = false,
  useMiniPostHeader = false,
  variant = "default",
  postComponentProps = {},
  onMediaSelect,
  activeMediaState,
  className = "",
}) {
  const mediaItems = useMemo(
    () => (Array.isArray(debate?.media) ? debate.media.filter(Boolean) : []),
    [debate?.media]
  );

  if (!debate) {
    return null;
  }

  const createdByProfile = debate.createdBy ?? {};
  const displayName = createdByProfile.displayName ?? debate.displayName;
  const handle = createdByProfile.handle ?? debate.handle;
  const initials =
    createdByProfile.initials ?? buildInitials(displayName, handle) ?? "";

  const normalizedMedia = mediaItems.map((item, index) => ({
    id: item.id ?? `${debate.id}-media-${index}`,
    type: item.type ?? "image",
    url: item.url,
    alt: item.alt ?? "Contenido del debate",
    poster: item.poster ?? item.thumbnail,
    aspectRatio: item.aspectRatio ?? null,
    objectFit: item.objectFit ?? null,
  }));

  const [primaryMedia, ...attachmentMedia] = normalizedMedia;

  const mappedPost = {
    id: debate.id,
    displayName: displayName ?? "",
    handle: handle ?? "",
    initials,
    avatarUrl: createdByProfile.avatarUrl ?? debate.avatarUrl ?? null,
    avatarColor: createdByProfile.avatarColor ?? debate.avatarColor ?? null,
    text: debate.context,
    postedAt: debate.postedAt,
    media: primaryMedia ?? null,
    attachments: {
      media: attachmentMedia,
      links: debate.links ?? [],
    },
    comments: debate.comments ?? [],
    debateSource: debate,
    stats: debate.stats ?? {
      replies: debate.comments?.length ?? 0,
      retweets: 0,
      likes: 0,
      dislikes: 0,
      views: 0,
    },
  };

  const panelClassName = [
    styles.debateDetailPanel,
    variant === "compact" ? styles.debateDetailPanelCompact : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <PostDetailPanel
      className={panelClassName}
      title="Debate"
      backButtonAriaLabel="Volver al foro"
      onBack={onBack}
      post={mappedPost}
      onOpenProfile={onOpenProfile}
      visibilityRootRef={visibilityRootRef}
      hideHeader={hideHeader}
      useMiniPostHeader={useMiniPostHeader}
      variant={variant}
      allowDiscussion={false}
      showReputation={false}
      onMediaSelect={onMediaSelect}
      activeMediaState={activeMediaState}
      postComponentProps={{
        showActions: true,
        showTone: false,
        showReputation: false,
        showPageCountTag: false,
        ...postComponentProps,
        mediaViewerProps: {
          DetailPanelComponent: DebateDetailPanel,
          detailPanelProps: {
            variant: "compact",
            hideHeader: true,
            useMiniPostHeader: true,
          },
          ...(postComponentProps?.mediaViewerProps ?? {}),
        },
      }}
    />
  );
}
