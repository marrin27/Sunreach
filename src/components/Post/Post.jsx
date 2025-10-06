import PostActions from "./PostActions";
import PostComments from "./PostComments";
import styles from "./Post.module.css";
import { formatAbsoluteTime, formatNumber } from "../../shared/utils/date";

export default function Post({
  post,
  onSelect,
  showComments = false,
  onOpenReply,
  inlineComposerRef,
  onComposerVisibilityChange,
  inlineCommentValue,
  onInlineCommentChange,
  onInlineCommentSubmit,
}) {
  const isInteractive = typeof onSelect === "function";

  const handleOpenReply = () => {
    if (typeof onOpenReply === "function") {
      onOpenReply(post);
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
      <span className={styles.avatar} aria-hidden="true">
        {post.initials}
      </span>
      <div className={styles.postContent}>
        <header className={styles.postHeader}>
          <span className={styles.displayName}>{post.displayName}</span>
          <span className={styles.handle}>{post.handle}</span>
          <span className={styles.time}>· {post.time}</span>
          {post.tone ? (
            <span className={styles.postTone} aria-label={`Categoría ${post.tone}`}>
              {post.tone}
            </span>
          ) : null}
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
            {typeof post.stats?.views === "number" ? (
              <>
                <span aria-hidden="true">·</span>
                <span className={styles.postTimestampMetric}>
                  {formatNumber(post.stats.views)} visualizaciones
                </span>
              </>
            ) : null}
          </div>
        ) : null}
        <PostActions stats={post.stats} onReply={handleOpenReply} />
        {showComments ? (
          <PostComments
            comments={post.comments}
            composerRef={inlineComposerRef}
            onVisibilityChange={onComposerVisibilityChange}
            value={inlineCommentValue}
            onValueChange={onInlineCommentChange}
            onSubmit={onInlineCommentSubmit}
          />
        ) : null}
      </div>
    </article>
  );
}
