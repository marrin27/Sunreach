import { useMemo, useRef, useState } from "react";

import { TabsNav } from "../../TabsNav";
import IconButton from "../../IconButton";
import TagChip from "../../TagChip";
import CommentActionButton from "../CommentActionButton";

import styles from "./PostComments.module.css";
import { formatNumber } from "../../../shared/utils/date";

const CURRENT_USER_INITIALS = "TU";
const CURRENT_USER_DISPLAY_NAME = "Redacción 24/7";
const CURRENT_USER_HANDLE = "@tu_redaccion";
// Imagen de referencia para la redacción actualmente autenticada.
const CURRENT_USER_AVATAR_URL =
  "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80";

function assignRef(node, forwardedRef) {
  if (!forwardedRef) return;
  if (typeof forwardedRef === "function") forwardedRef(node);
  else forwardedRef.current = node;
}

function combineClassNames(...classes) {
  return classes.filter(Boolean).join(" ");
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

function CommentAvatar({ avatarUrl, initials, displayName, handle, className = "" }) {
  const resolvedInitials = resolveAvatarInitials(initials, displayName, handle);
  const effectiveAvatarUrl = avatarUrl || buildAvatarPlaceholder(handle, resolvedInitials);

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
    <span className={combineClassNames(styles.commentAvatarInitials, className)} aria-hidden="true">
      {resolvedInitials}
    </span>
  );
}

function formatMention(handle, displayName) {
  const h = handle?.trim();
  if (h) return h.startsWith("@") ? h : `@${h}`;

  const n = displayName?.trim();
  return n ? `@${n}` : "";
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
  const [isFocused, setIsFocused] = useState(false);

  return (
    <form
      ref={formRef}
      className={combineClassNames(
        styles.commentComposer,
        isFocused ? styles.commentComposerFocused : "",
        className
      )}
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
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
            ></textarea>
          </label>
        </div>
      </div>
      <div className={styles.commentComposerFooter}>
        <div className={styles.commentComposerMeta}>{footerContent}</div>
        <div className={styles.commentComposerActions}>
          {footerActions}
          <button type="submit" className={styles.commentSubmit} disabled={isSubmitDisabled}>
            {submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}

export default function PostComments({
  orderedComments = [],
  composerRef,
  conversationMode,
  onConversationModeToggle,
  commentOrderTabs = [],
  commentOrder,
  onCommentOrderChange,
  selectedComment,
  selectedCommentId,
  selectedReplies = [],
  onSelectComment,
  activeReplyTarget,
  onReplyTargetSelect,
  discussionIntent,
  discussionIntentOptions = [],
  onDiscussionIntentChange,
  discussionAttachments = { media: [], links: [] },
  onDiscussionFilesSelected,
  isAddingDiscussionLink = false,
  discussionLinkValue = "",
    onDiscussionLinkToggle,
    onDiscussionLinkValueChange,
    onDiscussionLinkAdd,
    onDiscussionAttachmentRemove,
    discussionError,
    onDiscussionErrorChange,
    replyDrafts = {},
    replySubmitDisabled = {},
  onReplyDraftChange,
  onReplySubmit,
  replyCollections = {},
  replyCounts = {},
  composerValue = "",
  onComposerChange,
  onSubmit,
  isSubmitting: isComposerSubmitting = false,
  isComposerSubmitDisabled = false,
  composerPlaceholder,
  composerAriaLabel,
  composerSubmitLabel,
  onOpenProfile,
  commentReactions,
  replyReactions,
  onCommentLike,
  onCommentDislike,
  onReplyLike,
  onReplyDislike,
  renderReactionButtons,
}) {
  const composerContainerRef = useRef(null);
  const discussionFileInputRef = useRef(null);
  const threadComposerRef = useRef(null);
  const threadComposerContainerRef = useRef(null);

  const isDiscussionMode = conversationMode === "discursion";
  const discussionMediaItems = useMemo(
    () => discussionAttachments?.media ?? [],
    [discussionAttachments]
  );
  const discussionLinkItems = useMemo(
    () => discussionAttachments?.links ?? [],
    [discussionAttachments]
  );
  const resolvedCommentReactions = commentReactions ?? {};
  const resolvedReplyReactions = replyReactions ?? {};

  const handleChange = (e) => {
    onComposerChange?.(e.target.value);
  };

  const toggleConversationMode = () => {
    onConversationModeToggle?.();
  };

  const handleDiscussionAddMediaClick = () => {
    discussionFileInputRef.current?.click();
    onDiscussionErrorChange?.(false);
  };

  const handleDiscussionFilesSelected = (event) => {
    onDiscussionFilesSelected?.(event);
  };

  const handleToggleDiscussionLinkInput = () => {
    onDiscussionLinkToggle?.();
  };

  const handleDiscussionLinkValueChange = (event) => {
    onDiscussionLinkValueChange?.(event.target.value);
  };

  const handleAddDiscussionLink = () => {
    onDiscussionLinkAdd?.();
  };

  const handleRemoveDiscussionAttachment = (type, id) => {
    onDiscussionAttachmentRemove?.(type, id);
  };

  const handleComposerSubmit = (event) => {
    event.preventDefault();
    onSubmit?.(event);
  };

  const handleCommentSelect = (commentId) => {
    onSelectComment?.(commentId);
  };

  const handleCommentKeyDown = (e, commentId) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleCommentSelect(commentId);
    }
  };

  const handleSubcommentChange = (commentId, nextValue) => {
    onReplyDraftChange?.(commentId, nextValue);
  };

  const handleReplyTargetSelect = (commentId, reply) => {
    onReplyTargetSelect?.({
      commentId,
      replyId: reply.id,
      displayName: reply.displayName,
      handle: reply.handle,
    });
  };

  const handleSubcommentSubmit = (e, commentId) => {
    e.preventDefault();
    const draft = replyDrafts[commentId] ?? "";
    onReplySubmit?.(commentId, { text: draft, replyTarget: activeReplyTarget });
  };

  const renderCommentActions = (comment, reaction, isThreadActive) => {
    const totalReplies = replyCounts[comment.id] ?? comment.replies?.length ?? 0;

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
            onClick={(e) => {
              e.stopPropagation();
              handleCommentSelect(comment.id);
            }}
            onKeyDown={(e) => e.stopPropagation()}
          />
        ) : null}
        {typeof renderReactionButtons === "function"
          ? renderReactionButtons({
              reaction,
              onLike: (event) => {
                event.stopPropagation();
                onCommentLike?.(comment.id);
              },
              onDislike: (event) => {
                event.stopPropagation();
                onCommentDislike?.(comment.id);
              },
            })
          : null}
      </div>
    );
  };

  const renderReplyActions = (commentId, reply, reaction) => {
    const isActive =
      activeReplyTarget?.commentId === commentId && activeReplyTarget?.replyId === reply.id;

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
          onClick={() => {
            if (isActive) handleCommentSelect(commentId);
            else handleReplyTargetSelect(commentId, reply);
          }}
        />
        {typeof renderReactionButtons === "function"
          ? renderReactionButtons({
              reaction,
              onLike: (event) => {
                event.stopPropagation();
                onReplyLike?.(commentId, reply.id);
              },
              onDislike: (event) => {
                event.stopPropagation();
                onReplyDislike?.(commentId, reply.id);
              },
            })
          : null}
      </div>
    );
  };

  const renderEvidenceAttachments = (comment) => {
    const mediaItems = comment?.attachments?.media ?? [];
    const isDiscussion = comment?.mode === "discursion";

    if (!mediaItems.length) {
      return null;
    }

    return (
      <div className={styles.commentEvidence}>
        <div
          className={`${styles.commentEvidenceMedia} ${
            mediaItems.length > 1 ? styles.commentEvidenceMediaGrid : ""
          }`.trim()}
          data-count={mediaItems.length}
        >
          {mediaItems.map((item) => (
            <figure key={item.id ?? item.url} className={styles.commentEvidenceMediaItem}>
              {item.type === "video" ? (
                <video
                  src={item.url}
                  className={styles.commentEvidenceVisual}
                  controls
                  playsInline
                  muted
                ></video>
              ) : (
                <img
                  src={item.url}
                  alt={item.alt ?? "Adjunto multimedia"}
                  className={styles.commentEvidenceVisual}
                  loading="lazy"
                />
              )}
              {isDiscussion ? null : item.alt ? (
                <figcaption className={styles.commentEvidenceCaption}>{item.alt}</figcaption>
              ) : null}
            </figure>
          ))}
        </div>
      </div>
    );
  };

  const renderCommentList = () => {
    const emptyMessage = isDiscussionMode ? "Aún no hay discursiones" : "Sé el primero en comentar";

    const toggleTooltip = `Pulsa aqui para cambiar al modo ${
      isDiscussionMode ? "comentarios" : "discursión"
    }`;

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
              onClick={toggleConversationMode}
              aria-pressed={isDiscussionMode}
              aria-label="Alternar entre comentarios y discursiones"
              title={toggleTooltip}
            >
              <span className={styles.commentModeLabel}>
                {isDiscussionMode ? "Discursión" : "Comentarios"}
              </span>
              <i className={`fa-solid fa-right-left ${styles.commentModeToggleIcon}`} aria-hidden="true"></i>
            </button>
          </div>
          <div className={styles.commentsHeaderActions}>
            <TabsNav
              ariaLabel="Ordenar comentarios"
              className={`${styles.commentsTabs} ${styles.commentModeTabs}`}
              tabs={commentOrderTabs}
              activeTab={commentOrder}
              onTabChange={onCommentOrderChange}
            />
          </div>
        </header>

        <CommentComposerForm
          formRef={composerContainerRef}
          textareaRef={composerRef}
          value={composerValue}
          placeholder={composerPlaceholder}
          ariaLabel={composerAriaLabel}
          onChange={handleChange}
          onSubmit={handleComposerSubmit}
          submitLabel={composerSubmitLabel}
          isSubmitDisabled={isComposerSubmitDisabled}
          footerContent={
            isDiscussionMode ? (
              <>
                <div className={styles.discussionFooterRow}>
                  <div className={styles.discussionToolbar}>
                    <button
                      type="button"
                      className={`${styles.composerActionButton} ${styles.composerActionButtonRequired}`}
                      onClick={handleDiscussionAddMediaClick}
                      title="Añadir imagen o vídeo"
                      aria-label="Añadir imagen o vídeo"
                    >
                      <i className="fa-regular fa-image" aria-hidden="true"></i>
                    </button>

                    <input
                      ref={discussionFileInputRef}
                      type="file"
                      accept="image/*,video/*"
                      multiple
                      className={styles.hiddenInput}
                      onChange={handleDiscussionFilesSelected}
                      tabIndex={-1}
                    />

                    <button
                      type="button"
                      className={`${styles.composerActionButton} ${styles.composerActionButtonRequired}`}
                      onClick={handleToggleDiscussionLinkInput}
                      title="Añadir enlace"
                      aria-label="Añadir enlace"
                      aria-pressed={isAddingDiscussionLink}
                    >
                      <i className="fa-solid fa-link" aria-hidden="true"></i>
                    </button>
                  </div>

                  <div className={styles.discussionToggleGroup}>
                    <div
                      className={styles.discussionIntentSwitch}
                      role="group"
                      aria-label="Elegir tipo de discursión"
                    >
                      {discussionIntentOptions.map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          className={`${styles.discussionSwitchButton} ${
                            discussionIntent === option.id ? styles.discussionSwitchButtonActive : ""
                          }`}
                          onClick={() => onDiscussionIntentChange?.(option.id)}
                        >
                          <i className={`${option.icon} ${styles.discussionSwitchIcon}`} aria-hidden="true"></i>
                          <span>{option.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {discussionError ? (
                  <p className={styles.discussionError}>
                    Añade al menos un recurso multimedia o un enlace.
                  </p>
                ) : null}

                {isAddingDiscussionLink ? (
                  <div className={styles.discussionLinkRow}>
                    <label className={styles.discussionLinkField}>
                      <span className="visually-hidden">Añadir enlace de evidencias</span>
                      <input
                        type="url"
                        value={discussionLinkValue}
                        placeholder="Pega un enlace de evidencia"
                        onChange={handleDiscussionLinkValueChange}
                      />
                    </label>
                    <button
                      type="button"
                      className={styles.discussionLinkButton}
                      onClick={handleAddDiscussionLink}
                    >
                      Añadir enlace
                    </button>
                  </div>
                ) : null}

                {discussionMediaItems.length || discussionLinkItems.length ? (
                  <ul className={styles.discussionAttachmentList}>
                    {discussionMediaItems.map((item) => (
                      <li key={item.id} className={styles.discussionAttachment}>
                        <span className={styles.discussionAttachmentLabel}>{item.name ?? item.url}</span>
                        <button
                          type="button"
                          className={styles.discussionAttachmentRemove}
                          onClick={() => handleRemoveDiscussionAttachment("media", item.id)}
                          aria-label="Eliminar adjunto"
                        >
                          <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                        </button>
                      </li>
                    ))}
                    {discussionLinkItems.map((item) => (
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
                          onClick={() => handleRemoveDiscussionAttachment("links", item.id)}
                          aria-label="Eliminar enlace"
                        >
                          <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </>
            ) : null
          }
          footerActions={null}
        />

        <div className={styles.commentListWrapper}>
          {orderedComments.length > 0 ? (
            <ul className={styles.commentList}>
              {orderedComments.map((comment) => {
                const reaction =
                  resolvedCommentReactions[comment.id] ?? {
                    likes: comment.likes ?? 0,
                    dislikes: comment.dislikes ?? 0,
                    liked: false,
                    disliked: false,
                  };

                const isThreadActive = selectedCommentId === comment.id;

                return (
                  <li
                    key={comment.id}
                    className={styles.commentItem}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleCommentSelect(comment.id)}
                    onKeyDown={(e) => handleCommentKeyDown(e, comment.id)}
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
                          <span className={styles.commentTime}>{comment.time ?? comment.relativeTime}</span>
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

                        {renderCommentActions(comment, reaction, isThreadActive)}
                      </div>

                      {Array.isArray(comment.replies) && comment.replies.length ? (
                        <ul className={styles.commentReplyPreview}>
                          {comment.replies.slice(0, 2).map((reply) => (
                            <li key={reply.id} className={styles.commentReplyItem}>
                              <CommentAvatar
                                className={styles.commentReplyAvatar}
                                avatarUrl={reply.avatarUrl}
                                initials={reply.initials ?? CURRENT_USER_INITIALS}
                                displayName={reply.displayName}
                                handle={reply.handle}
                              />
                              <div className={styles.commentReplyContent}>
                                <div className={styles.commentReplyHeader}>
                                  <span className={styles.commentReplyDisplayName}>{reply.displayName}</span>
                                  <span className={styles.commentReplyHandle}>{reply.handle}</span>
                                  <span className={styles.commentReplyTime}>{reply.time ?? reply.relativeTime}</span>
                                </div>
                                <p className={styles.commentReplyText}>{reply.text}</p>
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  </li>
                );
              })}

            </ul>
          ) : (
            <p className={styles.commentEmpty}>{emptyMessage}</p>
          )}
        </div>
      </section>
    );
  };

  if (!selectedComment) {
    return renderCommentList();
  }

  const reaction =
    resolvedCommentReactions[selectedComment.id] ?? {
      likes: selectedComment.likes ?? 0,
      dislikes: selectedComment.dislikes ?? 0,
      liked: false,
      disliked: false,
    };
  const subcommentDraft = replyDrafts[selectedComment.id] ?? "";
  const replyTarget =
    activeReplyTarget && activeReplyTarget.commentId === selectedComment.id
      ? activeReplyTarget
      : null;
  const commentComposerTarget = replyTarget ?? {
    commentId: selectedComment.id,
    replyId: null,
    displayName: selectedComment.displayName,
    handle: selectedComment.handle,
  };

  const renderThreadComposer = (target) => {
    if (!target || target.commentId !== selectedComment.id) return null;

    const placeholder = target.replyId
      ? `Responder a ${target.displayName}`
      : `Responder a ${selectedComment.displayName}`;

    return (
      <CommentComposerForm
        className={styles.commentThreadComposer}
        textareaRef={threadComposerRef}
        value={subcommentDraft}
        placeholder={placeholder}
        onChange={(e) => handleSubcommentChange(selectedComment.id, e.target.value)}
        onSubmit={(e) => handleSubcommentSubmit(e, selectedComment.id)}
        submitLabel="Responder"
        isSubmitDisabled={replySubmitDisabled[selectedComment.id]}
      />
    );
  };

  const renderReplies = () => {
    if (!selectedReplies.length) {
      return (
        <p className={styles.commentThreadEmpty}>
          Aún no hay respuestas. Sé el primero en participar.
        </p>
      );
    }

    return (
      <div className={styles.commentThreadListWrapper}>
        <ul className={`${styles.commentList} ${styles.commentThreadList}`}>
          {selectedReplies.map((reply) => {
            const key = `${selectedComment.id}:${reply.id}`;
            const replyReaction =
              resolvedReplyReactions[key] ?? {
                likes: reply.likes ?? 0,
                dislikes: reply.dislikes ?? 0,
                liked: false,
                disliked: false,
              };

            const handleReplyKeyDown = (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                handleReplyTargetSelect(selectedComment.id, reply);
              }
            };

            return (
              <li
                key={reply.id}
                className={styles.commentItem}
                role="button"
                tabIndex={0}
                onClick={() => handleReplyTargetSelect(selectedComment.id, reply)}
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
                    <button
                      type="button"
                      className={styles.commentHandleButton}
                      onClick={(event) => {
                        event.stopPropagation();
                        onOpenProfile?.(reply);
                      }}
                      aria-label={`Abrir perfil de ${reply.displayName}`}
                    >
                      <span className={styles.commentHandle}>
                        {reply.handle || formatMention(reply.handle, reply.displayName)}
                      </span>
                    </button>
                    <span aria-hidden="true">·</span>
                    <span className={styles.commentTime}>{reply.relativeTime ?? reply.time}</span>
                  </div>

                  <p className={styles.commentText}>{reply.text}</p>
                  {renderReplyActions(selectedComment.id, reply, replyReaction)}
                </div>
              </li>
            );
          })}

        </ul>
      </div>
    );
  };

  return (
    <section
      className={`${styles.commentsSection} ${styles.commentThreadSection}`}
      aria-label="Respuestas del comentario seleccionado"
    >
      <header className={styles.commentThreadHeader}>
        <IconButton
          className={styles.commentThreadBackButton}
          icon="fa-solid fa-arrow-left"
          label="Volver a los comentarios"
          title="Volver a los comentarios"
          onClick={() => handleCommentSelect(null)}
        />
        <h3 className={`${styles.commentsTitle} ${styles.commentThreadTitle}`}>Respuestas</h3>
        {commentComposerTarget ? (
          <button
            type="button"
            className={styles.commentThreadReplyButton}
            onClick={() => {
              threadComposerContainerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
              requestAnimationFrame(() => {
                threadComposerRef.current?.focus({ preventScroll: true });
              });
            }}
          >
            Responder
          </button>
        ) : null}
      </header>

      <article className={styles.commentThreadFocus} aria-label="Comentario seleccionado">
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
        <div className={`${styles.commentBody} ${styles.commentThreadFocusBody}`}>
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
              <span className={styles.commentDisplayName}>{selectedComment.displayName}</span>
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
            <span className={styles.commentTime}>{selectedComment.time ?? selectedComment.relativeTime}</span>
            {selectedComment.mode === "discursion" ? (
              <TagChip
                label={selectedComment.intent === "refutar" ? "Refutación" : "Aclaración"}
                variant="static"
                size="sm"
              />
            ) : null}
            {selectedComment.attachmentCount ? (
              <TagChip
                label={`${selectedComment.attachmentCount} adjunto${
                  selectedComment.attachmentCount === 1 ? "" : "s"
                }`}
                variant="mono"
                size="sm"
              />
            ) : null}
          </div>
          <p className={styles.commentText}>{selectedComment.text}</p>
          {renderEvidenceAttachments(selectedComment)}
          <div className={styles.commentFooter}>
            <div className={styles.commentReactions}>
              <span className={styles.commentReaction}>
                <i className="fa-regular fa-thumbs-up" aria-hidden="true"></i>
                <span>{reaction.likes ?? 0}</span>
              </span>
              <span className={styles.commentReaction}>
                <i className="fa-regular fa-thumbs-down" aria-hidden="true"></i>
                <span>{reaction.dislikes ?? 0}</span>
              </span>
            </div>
            {renderCommentActions(selectedComment, reaction, true)}
          </div>
        </div>
      </article>

      {renderReplies()}

      <div ref={threadComposerContainerRef}>{renderThreadComposer(commentComposerTarget)}</div>
    </section>
  );
}

