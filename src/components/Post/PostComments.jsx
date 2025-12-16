import { useMemo } from "react";

import { TabsNav } from "../TabsNav";
import IconButton from "../IconButton";
import TagChip from "../TagChip";

import styles from "./Post.module.css";
import { formatNumber, formatRelativeTime } from "../../shared/utils/date";

const CURRENT_USER_INITIALS = "TU";
const CURRENT_USER_DISPLAY_NAME = "Redacción 24/7";
const CURRENT_USER_HANDLE = "@tu_redaccion";
const CURRENT_USER_AVATAR_URL =
  "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80";

const COMMENT_ORDER_TABS = [
  { id: "top", label: "Top" },
  { id: "recientes", label: "Recientes" },
];

function combineClassNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

function assignRef(node, forwardedRef) {
  if (!forwardedRef) return;
  if (typeof forwardedRef === "function") forwardedRef(node);
  else forwardedRef.current = node;
}

function resolveAvatarInitials(initials, displayName, handle) {
  if (typeof initials === "string" && initials.trim()) {
    return initials.trim().slice(0, 2).toUpperCase();
  }

  const baseLabel = displayName?.trim() || handle?.replace(/^@/, "")?.trim();
  if (!baseLabel) {
    return "??";
  }

  return baseLabel
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function buildAvatarPlaceholder(handle, initials) {
  if (!handle && !initials) {
    return null;
  }

  const baseHandle =
    typeof handle === "string" && handle.trim()
      ? handle.replace(/^@/, "").trim().toLowerCase()
      : "perfil";
  const safeInitials = initials ? initials.slice(0, 2).toUpperCase() : "";
  return `https://avatar.vercel.sh/${encodeURIComponent(baseHandle)}.svg?text=${encodeURIComponent(
    safeInitials
  )}`;
}

function CommentAvatar({
  avatarUrl,
  initials,
  displayName,
  handle,
  className = "",
}) {
  const resolvedInitials = resolveAvatarInitials(initials, displayName, handle);
  const effectiveAvatarUrl =
    avatarUrl || buildAvatarPlaceholder(handle, resolvedInitials);

  if (effectiveAvatarUrl) {
    return (
      <img
        src={effectiveAvatarUrl}
        alt={`Avatar de ${displayName ?? handle ?? "la cuenta"}`}
        className={combineClassNames(styles.commentAvatarImage, className)}
        loading="lazy"
      />
    );
  }

  return (
    <span
      className={combineClassNames(styles.commentAvatarInitials, className)}
      aria-hidden="true"
    >
      {resolvedInitials}
    </span>
  );
}

function CommentActionButton({
  isActive = false,
  onClick,
  onKeyDown,
  icon,
  activeIcon,
  label,
  title,
  count,
  showCount = true,
  className = "",
}) {
  return (
    <button
      type="button"
      className={combineClassNames(
        styles.commentActionButton,
        className,
        isActive ? styles.commentActionButtonActive : ""
      )}
      aria-label={label}
      aria-pressed={isActive}
      title={title ?? (!showCount ? label : undefined)}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      <i
        className={`${isActive ? activeIcon : icon} ${styles.commentActionIcon}`}
        aria-hidden="true"
      ></i>
      {showCount && typeof count === "number" ? (
        <span>{formatNumber(count)}</span>
      ) : null}
    </button>
  );
}

function ReactionButtons({ reaction, onLike, onDislike }) {
  return (
    <>
      <CommentActionButton
        isActive={reaction?.liked}
        icon="fa-regular fa-thumbs-up"
        activeIcon="fa-solid fa-thumbs-up"
        label={`Me gusta (${formatNumber(reaction?.likes ?? 0)})`}
        count={reaction?.likes ?? 0}
        onClick={onLike}
      />
      <CommentActionButton
        isActive={reaction?.disliked}
        icon="fa-regular fa-thumbs-down"
        activeIcon="fa-solid fa-thumbs-down"
        label={`No me gusta (${formatNumber(reaction?.dislikes ?? 0)})`}
        count={reaction?.dislikes ?? 0}
        onClick={onDislike}
      />
    </>
  );
}

function CommentComposerForm({
  formRef,
  className,
  textareaRef,
  value,
  placeholder,
  ariaLabel,
  onChange,
  onSubmit,
  submitLabel,
  isSubmitDisabled,
  children,
  footerContent,
  footerActions,
}) {
  return (
    <form
      ref={formRef}
      className={combineClassNames(styles.commentComposer, className)}
      onSubmit={onSubmit}
    >
      <div className={styles.commentComposerBody}>
        <span
          className={`${styles.commentComposerAvatar} ${styles.commentAvatar} rounded-circle`}
          aria-hidden="true"
        >
          <CommentAvatar
            avatarUrl={CURRENT_USER_AVATAR_URL}
            initials={CURRENT_USER_INITIALS}
            displayName={CURRENT_USER_DISPLAY_NAME}
            handle={CURRENT_USER_HANDLE}
          />
        </span>
        <div className={styles.commentComposerFields}>
          <label className={styles.commentComposerField}>
            <textarea
              ref={(node) => assignRef(node, textareaRef)}
              className={styles.commentComposerTextarea}
              placeholder={placeholder}
              value={value}
              onChange={onChange}
              aria-label={ariaLabel ?? placeholder}
              rows={1}
            ></textarea>
          </label>
          {children}
        </div>
      </div>
      <div className={styles.commentComposerFooter}>
        <div className={styles.commentComposerMeta}>{footerContent}</div>
        <div className={styles.commentComposerActions}>
          {footerActions}
          <button
            type="submit"
            className={styles.commentSubmit}
            disabled={isSubmitDisabled}
          >
            {submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}

/**
 * Presentational renderer for comments and discursion threads.
 * All stateful operations (orden, modo, adjuntos, menciones, observadores) deben resolverse fuera y pasarse como props.
 */
export default function PostComments({
  conversationMode = "comentarios",
  commentOrder = "recientes",
  onConversationModeChange,
  onCommentOrderChange,
  comments = [],
  emptyMessage = "Todavía no hay comentarios",
  commentReactions = {},
  replyReactions = {},
  onReact,
  onReplyReact,
  onOpenProfile,
  onSelectComment,
  selectedComment,
  combinedReplies = [],
  replyTarget,
  onCloseThread,
  onReplyTargetSelect,
  onReplyShortcut,
  commentComposerProps = {},
  discussionComposerProps = {},
  threadComposerProps = {},
}) {
  const isDiscussionMode = conversationMode === "discursion";
  const orderedComments = useMemo(() => comments, [comments]);

  const renderEvidenceAttachments = (comment) => {
    const mediaItems = comment?.attachments?.media ?? [];
    const isDiscussion = comment?.mode === "discursion";

    if (!mediaItems.length) {
      return null;
    }

    return (
      <div
        className={combineClassNames(
          styles.commentEvidenceGrid,
          isDiscussion ? styles.commentEvidenceGridDense : ""
        )}
      >
        {mediaItems.map((item) => (
          <figure key={item.id} className={styles.commentEvidenceItem}>
            {item.type === "video" ? (
              <video
                src={item.url}
                className={styles.commentEvidenceMedia}
                controls
                playsInline
              ></video>
            ) : (
              <img
                src={item.url}
                alt={item.alt ?? "Adjunto"}
                className={styles.commentEvidenceMedia}
                loading="lazy"
              />
            )}
            {item.caption ? (
              <figcaption className={styles.commentEvidenceCaption}>
                {item.caption}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>
    );
  };

  const renderCommentActions = (comment, reaction, isThreadActive) => {
    const totalReplies = comment.repliesCount ?? comment.replies?.length ?? 0;

    return (
      <div className={styles.commentActions}>
        {!isDiscussionMode ? (
          <CommentActionButton
            isActive={isThreadActive}
            icon="fa-regular fa-comment-dots"
            activeIcon="fa-solid fa-comment-dots"
            label={`Respuestas (${formatNumber(totalReplies)})`}
            title={`Respuestas (${formatNumber(totalReplies)})`}
            count={totalReplies}
            onClick={(event) => {
              event.stopPropagation();
              onSelectComment?.(comment.id);
            }}
            onKeyDown={(event) => event.stopPropagation()}
          />
        ) : null}
        <ReactionButtons
          reaction={reaction}
          onLike={(event) => {
            event.stopPropagation();
            onReact?.(comment.id, "likes");
          }}
          onDislike={(event) => {
            event.stopPropagation();
            onReact?.(comment.id, "dislikes");
          }}
        />
      </div>
    );
  };

  const renderReplyActions = (commentId, reply, reaction) => {
    const isActive =
      replyTarget?.commentId === commentId && replyTarget?.replyId === reply.id;

    return (
      <div className={styles.commentActions}>
        <CommentActionButton
          isActive={isActive}
          className={styles.commentActionButtonIconOnly}
          icon="fa-regular fa-comment-dots"
          activeIcon="fa-solid fa-comment-dots"
          label={`Responder a ${reply.displayName}`}
          title={`Responder a ${reply.displayName}`}
          showCount={false}
          onClick={() => onReplyTargetSelect?.(commentId, reply)}
        />
        <ReactionButtons
          reaction={reaction}
          onLike={(event) => {
            event.stopPropagation();
            onReplyReact?.(commentId, reply.id, "likes");
          }}
          onDislike={(event) => {
            event.stopPropagation();
            onReplyReact?.(commentId, reply.id, "dislikes");
          }}
        />
      </div>
    );
  };

  const renderDiscussionComposer = () => {
    const {
      intent = "aclarar",
      onIntentChange,
      mediaItems = [],
      linkItems = [],
      onAddMediaClick,
      onToggleAddLink,
      onConfirmLink,
      isAddingLink,
      linkValue = "",
      onLinkValueChange,
      onRemoveAttachment,
      error,
    } = discussionComposerProps;

    if (isDiscussionMode && !commentComposerProps.hideComposer) {
      return (
        <div className={styles.discussionComposerPanel}>
          <div className={styles.discussionIntentRow}>
            <span className={styles.discussionIntentLabel}>Objetivo</span>
            <div className={styles.discussionIntentButtons}>
              <IconButton
                className={combineClassNames(
                  styles.discussionIntentButton,
                  intent === "aclarar" ? styles.discussionIntentButtonActive : ""
                )}
                label="Aclaración"
                icon="fa-regular fa-lightbulb"
                onClick={() => onIntentChange?.("aclarar")}
              />
              <IconButton
                className={combineClassNames(
                  styles.discussionIntentButton,
                  intent === "refutar" ? styles.discussionIntentButtonActive : ""
                )}
                label="Refutación"
                icon="fa-solid fa-flag"
                onClick={() => onIntentChange?.("refutar")}
              />
            </div>
          </div>

          <div className={styles.discussionAttachmentRow}>
            <div className={styles.discussionAttachmentActions}>
              <IconButton
                className={styles.discussionAttachmentButton}
                label="Añadir adjunto"
                icon="fa-regular fa-image"
                onClick={onAddMediaClick}
              />
              <IconButton
                className={styles.discussionAttachmentButton}
                label="Añadir enlace"
                icon="fa-solid fa-link"
                onClick={onToggleAddLink}
              />
            </div>

            {isAddingLink ? (
              <div className={styles.discussionLinkInputRow}>
                <input
                  type="url"
                  value={linkValue}
                  onChange={onLinkValueChange}
                  className={styles.discussionLinkInput}
                  placeholder="Pega un enlace a la prueba"
                />
                <button
                  type="button"
                  className={styles.discussionLinkConfirm}
                  onClick={onConfirmLink}
                  disabled={!linkValue?.trim()}
                >
                  Añadir
                </button>
              </div>
            ) : null}

            {mediaItems.length ? (
              <div
                className={styles.discussionMediaGrid}
                data-count={mediaItems.length}
              >
                {mediaItems.map((item) => (
                  <figure
                    key={item.id}
                    className={styles.discussionMediaItem}
                    aria-label={item.name ?? "Adjunto"}
                  >
                    {item.type === "video" ? (
                      <video
                        src={item.previewUrl || item.url}
                        className={styles.discussionMedia}
                        controls
                        playsInline
                      ></video>
                    ) : (
                      <img
                        src={item.previewUrl || item.url}
                        alt={item.name ?? "Adjunto"}
                        className={styles.discussionMedia}
                        loading="lazy"
                      />
                    )}
                    <button
                      type="button"
                      className={styles.discussionRemoveAttachment}
                      onClick={() => onRemoveAttachment?.("media", item.id)}
                      aria-label={`Eliminar ${
                        item.type === "video" ? "video" : "imagen"
                      } adjunta`}
                    >
                      <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                    </button>
                  </figure>
                ))}
              </div>
            ) : null}

            {linkItems.length ? (
              <ul className={styles.discussionLinkList}>
                {linkItems.map((item) => (
                  <li key={item.id} className={styles.discussionLinkItem}>
                    <i
                      className={`fa-solid fa-link ${styles.discussionLinkIcon}`}
                      aria-hidden="true"
                    ></i>
                    <a href={item.url} target="_blank" rel="noreferrer">
                      {item.label ?? item.url}
                    </a>
                    <button
                      type="button"
                      className={styles.discussionRemoveLink}
                      onClick={() => onRemoveAttachment?.("link", item.id)}
                      aria-label="Eliminar enlace"
                    >
                      <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}

            {error ? (
              <p className={styles.discussionError}>
                Añade al menos un recurso multimedia o un enlace.
              </p>
            ) : null}
          </div>
        </div>
      );
    }

    return null;
  };

  const renderCommentList = () => {
    const {
      formRef,
      textareaRef,
      value,
      placeholder,
      ariaLabel,
      onChange,
      onSubmit,
      submitLabel = "Comentar",
      isSubmitDisabled,
      footerContent,
      footerActions,
      hideComposer,
    } = commentComposerProps;

    return (
      <>
        {hideComposer ? null : (
          <CommentComposerForm
            formRef={formRef}
            textareaRef={textareaRef}
            value={value}
            placeholder={placeholder}
            ariaLabel={ariaLabel}
            onChange={onChange}
            onSubmit={onSubmit}
            submitLabel={submitLabel}
            isSubmitDisabled={isSubmitDisabled}
            footerContent={footerContent}
            footerActions={footerActions}
          >
            {renderDiscussionComposer()}
          </CommentComposerForm>
        )}

        <div className={styles.commentListWrapper}>
          {orderedComments.length > 0 ? (
            <ul className={styles.commentList}>
              {orderedComments.map((comment) => {
                const reaction =
                  commentReactions[comment.id] ?? {
                    likes: comment.likes ?? 0,
                    dislikes: comment.dislikes ?? 0,
                  };
                const isThreadActive = selectedComment?.id === comment.id;

                const relativeTime = comment.time ?? formatRelativeTime(comment.postedAt);

                return (
                  <li
                    key={comment.id}
                    className={styles.commentItem}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectComment?.(comment.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onSelectComment?.(comment.id);
                      }
                    }}
                  >
                    <button
                      type="button"
                      className={`${styles.commentAvatar} ${styles.commentAvatarButton} rounded-circle`}
                      onClick={(event) => {
                        event.stopPropagation();
                        onOpenProfile?.(comment);
                      }}
                      aria-label={`Abrir perfil de ${comment.displayName}`}
                    >
                      <CommentAvatar
                        avatarUrl={comment.avatarUrl}
                        initials={comment.initials}
                        displayName={comment.displayName}
                        handle={comment.handle}
                      />
                    </button>

                    <div className={styles.commentBody}>
                      <div className={styles.commentInteractiveArea}>
                        <div className={styles.commentMeta}>
                          <button
                            type="button"
                            className={styles.commentDisplayNameButton}
                            onClick={(event) => {
                              event.stopPropagation();
                              onOpenProfile?.(comment);
                            }}
                            aria-label={`Abrir perfil de ${comment.displayName}`}
                          >
                            <span className={styles.commentDisplayName}>{comment.displayName}</span>
                          </button>
                          {comment.isVerified ? (
                            <i
                              className={`fa-solid fa-circle-check ${styles.commentVerifiedIcon}`}
                              aria-label="Cuenta verificada"
                            ></i>
                          ) : null}
                          <button
                            type="button"
                            className={styles.commentHandleButton}
                            onClick={(event) => {
                              event.stopPropagation();
                              onOpenProfile?.(comment);
                            }}
                            aria-label={`Abrir perfil de ${comment.displayName}`}
                          >
                            <span className={styles.commentHandle}>{comment.handle}</span>
                          </button>
                          <span aria-hidden="true">·</span>
                          <span className={styles.commentTime}>{relativeTime}</span>
                          {comment.mode === "discursion" ? (
                            <TagChip
                              label={comment.intent === "refutar" ? "Refutación" : "Aclaración"}
                              variant="static"
                              className={`${styles.commentDiscussionTag} ${styles.commentMetaTag}`.trim()}
                            />
                          ) : null}
                        </div>

                        <p className={styles.commentText}>{comment.text}</p>
                        {renderEvidenceAttachments(comment)}
                      </div>

                      {renderCommentActions(comment, reaction, isThreadActive)}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className={styles.commentEmpty}>{emptyMessage}</p>
          )}
        </div>
      </>
    );
  };

  const renderThreadComposer = (target) => {
    const {
      formRef,
      textareaRef,
      value,
      placeholder,
      ariaLabel,
      onChange,
      onSubmit,
      submitLabel = "Responder",
      isSubmitDisabled,
      footerContent,
      footerActions,
      isVisible = true,
    } = threadComposerProps;

    if (!isVisible) {
      return null;
    }

    return (
      <CommentComposerForm
        formRef={formRef}
        textareaRef={textareaRef}
        value={value}
        placeholder={placeholder ?? `Responder a ${target.displayName}`}
        ariaLabel={ariaLabel}
        onChange={onChange}
        onSubmit={onSubmit}
        submitLabel={submitLabel}
        isSubmitDisabled={isSubmitDisabled}
        footerContent={footerContent}
        footerActions={footerActions}
      />
    );
  };

  const toggleTooltip = `Pulsa aqui para cambiar al modo ${
    isDiscussionMode ? "comentarios" : "discursión"
  }`;

  if (!selectedComment) {
    return (
      <section
        className={`${styles.commentsSection} ${styles.commentListSection} tw-flex tw-flex-col tw-gap-6`}
        aria-label={isDiscussionMode ? "Discursión de la noticia" : "Comentarios de la noticia"}
      >
        <header className={styles.commentsHeader}>
          <div className={styles.commentTitleGroup}>
            <button
              type="button"
              className={`${styles.commentModeToggle} ${
                isDiscussionMode ? styles.commentModeToggleActive : ""
              }`.trim()}
              onClick={() => onConversationModeChange?.(
                isDiscussionMode ? "comentarios" : "discursion"
              )}
              aria-pressed={isDiscussionMode}
              aria-label="Alternar entre comentarios y discursiones"
              title={toggleTooltip}
            >
              <span className={styles.commentModeLabel}>
                {isDiscussionMode ? "Discursión" : "Comentarios"}
              </span>
              <i
                className={`fa-solid fa-right-left ${styles.commentModeToggleIcon}`}
                aria-hidden="true"
              ></i>
            </button>
          </div>
          <div className={styles.commentsHeaderActions}>
            <TabsNav
              ariaLabel="Ordenar comentarios"
              className={styles.commentsTabs}
              tabs={COMMENT_ORDER_TABS}
              activeTab={commentOrder}
              onTabChange={(tabId) =>
                onCommentOrderChange?.(tabId === "top" ? "top" : "recientes")
              }
            />
          </div>
        </header>

        {renderCommentList()}
      </section>
    );
  }

  const reaction =
    commentReactions[selectedComment.id] ?? {
      likes: selectedComment.likes ?? 0,
      dislikes: selectedComment.dislikes ?? 0,
    };

  const relativeTime =
    selectedComment.time ?? formatRelativeTime(selectedComment.postedAt);

  const commentComposerTarget = replyTarget ?? {
    commentId: selectedComment.id,
    replyId: null,
    displayName: selectedComment.displayName,
    handle: selectedComment.handle,
  };

  return (
    <section
      className={`${styles.commentsSection} tw-flex tw-flex-col tw-gap-6`}
      aria-label="Hilo de comentarios"
    >
      <header className={styles.commentsHeader}>
        <div className={styles.commentTitleGroup}>
          <button
            type="button"
            className={styles.commentBackButton}
            onClick={onCloseThread}
          >
            <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
            <span>Volver</span>
          </button>
          <div className={styles.commentTitle}>Respuestas</div>
        </div>
        <div className={styles.commentsHeaderActions}>
          <button
            type="button"
            className={styles.commentQuickReply}
            onClick={onReplyShortcut}
          >
            <i className="fa-regular fa-comment-dots" aria-hidden="true"></i>
            <span>Responder</span>
          </button>
        </div>
      </header>

      <article className={styles.commentThreadEntry}>
        <div className={styles.commentThreadHeader}>
          <button
            type="button"
            className={`${styles.commentAvatar} ${styles.commentAvatarButton} rounded-circle`}
            onClick={(event) => {
              event.stopPropagation();
              onOpenProfile?.(selectedComment);
            }}
            aria-label={`Abrir perfil de ${selectedComment.displayName}`}
          >
            <CommentAvatar
              avatarUrl={selectedComment.avatarUrl}
              initials={selectedComment.initials}
              displayName={selectedComment.displayName}
              handle={selectedComment.handle}
            />
          </button>
          <div className={styles.commentMeta}>
            <button
              type="button"
              className={styles.commentDisplayNameButton}
              onClick={(event) => {
                event.stopPropagation();
                onOpenProfile?.(selectedComment);
              }}
              aria-label={`Abrir perfil de ${selectedComment.displayName}`}
            >
              <span className={styles.commentDisplayName}>
                {selectedComment.displayName}
              </span>
            </button>
            {selectedComment.isVerified ? (
              <i
                className={`fa-solid fa-circle-check ${styles.commentVerifiedIcon}`}
                aria-label="Cuenta verificada"
              ></i>
            ) : null}
            <button
              type="button"
              className={styles.commentHandleButton}
              onClick={(event) => {
                event.stopPropagation();
                onOpenProfile?.(selectedComment);
              }}
              aria-label={`Abrir perfil de ${selectedComment.displayName}`}
            >
              <span className={styles.commentHandle}>{selectedComment.handle}</span>
            </button>
            <span aria-hidden="true">·</span>
            <span className={styles.commentTime}>{relativeTime}</span>
          </div>
        </div>

        <div className={styles.commentBody}>
          {selectedComment.mode === "discursion" ? (
            <TagChip
              label={selectedComment.intent === "refutar" ? "Refutación" : "Aclaración"}
              variant="static"
              className={styles.commentDiscussionTag}
            />
          ) : null}
          <p className={styles.commentText}>{selectedComment.text}</p>
          {renderEvidenceAttachments(selectedComment)}
          {renderCommentActions(selectedComment, reaction, true)}
          {commentComposerTarget && !commentComposerTarget.replyId ? (
            <div className={styles.commentThreadComposerContainer}>
              {renderThreadComposer(commentComposerTarget)}
            </div>
          ) : null}
        </div>
      </article>

      <div className={styles.commentThreadListWrapper}>
        {combinedReplies.length > 0 ? (
          <ul className={`${styles.commentList} ${styles.commentThreadList}`}>
            {combinedReplies.map((reply) => {
              const key = `${selectedComment.id}:${reply.id}`;
              const replyReaction =
                replyReactions[key] ?? {
                  likes: reply.likes ?? 0,
                  dislikes: reply.dislikes ?? 0,
                };

              const handleReplyKeyDown = (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onReplyTargetSelect?.(selectedComment.id, reply);
                }
              };

              const replyTime = reply.relativeTime ?? reply.time ?? formatRelativeTime(reply.postedAt);

              return (
                <li
                  key={reply.id}
                  className={styles.commentItem}
                  role="button"
                  tabIndex={0}
                  onClick={() => onReplyTargetSelect?.(selectedComment.id, reply)}
                  onKeyDown={handleReplyKeyDown}
                >
                  <button
                    type="button"
                    className={`${styles.commentAvatar} ${styles.commentAvatarButton} rounded-circle`}
                    onClick={(event) => {
                      event.stopPropagation();
                      onOpenProfile?.(reply);
                    }}
                    aria-label={`Abrir perfil de ${reply.displayName}`}
                  >
                    <CommentAvatar
                      avatarUrl={reply.avatarUrl}
                      initials={reply.initials ?? CURRENT_USER_INITIALS}
                      displayName={reply.displayName}
                      handle={reply.handle}
                    />
                  </button>

                  <div className={styles.commentBody}>
                    <div className={styles.commentMeta}>
                      <button
                        type="button"
                        className={styles.commentDisplayNameButton}
                        onClick={(event) => {
                          event.stopPropagation();
                          onOpenProfile?.(reply);
                        }}
                        aria-label={`Abrir perfil de ${reply.displayName}`}
                      >
                        <span className={styles.commentDisplayName}>{reply.displayName}</span>
                      </button>
                      {reply.isVerified ? (
                        <i
                          className={`fa-solid fa-circle-check ${styles.commentVerifiedIcon}`}
                          aria-label="Cuenta verificada"
                        ></i>
                      ) : null}
                      <button
                        type="button"
                        className={styles.commentHandleButton}
                        onClick={(event) => {
                          event.stopPropagation();
                          onOpenProfile?.(reply);
                        }}
                        aria-label={`Abrir perfil de ${reply.displayName}`}
                      >
                        <span className={styles.commentHandle}>{reply.handle}</span>
                      </button>
                      <span aria-hidden="true">·</span>
                      <span className={styles.commentTime}>{replyTime}</span>
                    </div>

                    <p className={styles.commentText}>{reply.text}</p>
                    {renderReplyActions(selectedComment.id, reply, replyReaction)}

                    {replyTarget?.replyId === reply.id ? (
                      <div className={styles.commentReplyComposerContainer}>
                        {renderThreadComposer(replyTarget)}
                      </div>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className={styles.commentThreadEmpty}>
            Aún no hay respuestas. Sé el primero en participar.
          </p>
        )}
      </div>
    </section>
  );
}
