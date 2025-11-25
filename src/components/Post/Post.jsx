import PostActions from "./PostActions";
import PostComments from "./PostComments";
import styles from "./Post.module.css";
import TagChip from "../TagChip";
import { formatAbsoluteTime } from "../../shared/utils/date";

// Genera un avatar determinista basado en el identificador del perfil cuando no
// existe una imagen asociada en los datos simulados.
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

export default function Post({
  post,
  onSelect,
  showComments = false,
  initialCommentId,
  onOpenReply,
  inlineComposerRef,
  onComposerVisibilityChange,
  inlineCommentValue,
  onInlineCommentChange,
  onInlineCommentSubmit,
  isInlineCommentSubmitting = false,
  onOpenProfile,
}) {
  const isInteractive = typeof onSelect === "function";
  // Normalizamos el contenido del avatar para que soporte imágenes reales y
  // conserve las iniciales como alternativa accesible.
  const authorInitials =
    post.initials ||
    (post.displayName || post.handle || "?")
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  const authorAvatar =
    post.avatarUrl || post.avatar || buildAvatarPlaceholder(post.handle, authorInitials);

  const handleOpenReply = () => {
    if (typeof onOpenReply === "function") {
      onOpenReply(post);
    }
  };

  const handleOpenProfile = (event, profile = post) => {
    event?.stopPropagation();
    if (typeof onOpenProfile === "function" && profile) {
      onOpenProfile(profile);
    }
  };

  const handleClick = () => {
    if (isInteractive) {
      onSelect(post);
    }
  };

  const handleKeyDown = (event) => {
    if (!isInteractive) return;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(post);
    }
  };

  return (
    <article
      className={`${styles.postCard} ${
        isInteractive ? styles.postCardInteractive : ""
      }`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
    >
      <button
        type="button"
        className={`${styles.avatar} ${styles.avatarButton}`.trim()}
        onClick={(event) => handleOpenProfile(event, post)}
        aria-label={`Abrir perfil de ${post.displayName ?? "la cuenta"}`}
      >
        {authorAvatar ? (
          <img
            src={authorAvatar}
            alt={`Avatar de ${post.displayName ?? post.handle ?? "la cuenta"}`}
            className={styles.avatarImage}
            loading="lazy"
          />
        ) : (
          <span className={styles.avatarInitials} aria-hidden="true">
            {authorInitials}
          </span>
        )}
      </button>
      <div className={styles.postContent}>
        <header className={styles.postHeader}>
          <button
            type="button"
            className={styles.authorButton}
            onClick={(event) => handleOpenProfile(event, post)}
            aria-label={`Abrir perfil de ${post.displayName ?? post.handle ?? "la cuenta"}`}
          >
            <span className={styles.displayName}>{post.displayName}</span>
            <span className={styles.handle}>{post.handle}</span>
          </button>
          <span className={styles.time}>· {post.time}</span>
          {post.tone ? <TagChip label={post.tone} variant="static" /> : null}
        </header>
        <p className={styles.postText}>{post.text}</p>
        {post.media ? (
          <div className={styles.postMedia}>
            <img src={post.media} alt="Contenido relacionado con la publicación" loading="lazy" />
          </div>
        ) : null}
        {showComments && post.postedAt ? (
          <div className={styles.postTimestamp}>
            <time dateTime={post.postedAt}>{formatAbsoluteTime(post.postedAt)}</time>
          </div>
        ) : null}
        <PostActions post={post} stats={post.stats} onReply={handleOpenReply} />
        {showComments ? (
          <PostComments
            post={post}
            comments={post.comments}
            initialCommentId={initialCommentId}
            composerRef={inlineComposerRef}
            onVisibilityChange={onComposerVisibilityChange}
            value={inlineCommentValue}
            onValueChange={onInlineCommentChange}
            onSubmit={onInlineCommentSubmit}
            isSubmitting={isInlineCommentSubmitting}
            onOpenProfile={onOpenProfile}
          />
        ) : null}
      </div>
    </article>
  );
}
