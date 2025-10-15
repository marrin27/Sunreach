import PostActions from "./PostActions";
import PostComments from "./PostComments";
import { formatAbsoluteTime } from "../../shared/utils/date";

const combineClasses = (...classes) => classes.filter(Boolean).join(" ");

export default function Post({
  post,
  onSelect,
  showComments = false,
  onOpenReply,
  inlineComposerRef,
  inlineCommentValue,
  onInlineCommentChange,
  onInlineCommentSubmit,
  isInlineCommentSubmitting = false,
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
      className={combineClasses(
        "group relative flex gap-5 rounded-3xl border border-slate-800/50 bg-slate-900/70 p-6 text-slate-100 shadow-sm transition",
        isInteractive
          ? "cursor-pointer hover:border-brand-primary/50 hover:shadow-lg hover:shadow-brand-primary/20 focus-within:ring-2 focus-within:ring-brand-primary"
          : ""
      )}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
    >
      <span
        className="mt-1 inline-flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-brand-primary text-base font-semibold uppercase text-white shadow-lg shadow-brand-primary/30"
        aria-hidden="true"
      >
        {post.initials}
      </span>
      <div className="flex flex-1 flex-col gap-3">
        <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-slate-300">
          <span className="text-base font-semibold text-white">{post.displayName}</span>
          <span className="font-medium text-slate-400">{post.handle}</span>
          <span className="text-slate-500">· {post.time}</span>
          {post.tone ? (
            <span
              className="inline-flex items-center gap-2 rounded-full bg-brand-primary/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-primary"
              aria-label={`Categoría ${post.tone}`}
            >
              {post.tone}
            </span>
          ) : null}
        </header>
        <p className="text-base leading-relaxed text-slate-100">{post.text}</p>
        {post.media ? (
          <div className="overflow-hidden rounded-3xl border border-slate-800/60">
            <img
              src={post.media}
              alt="Contenido relacionado con la publicación"
              loading="lazy"
              className="h-auto w-full object-cover"
            />
          </div>
        ) : null}
        {showComments && post.postedAt ? (
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-800/60 pb-3 text-sm text-slate-400">
            <time
              dateTime={post.postedAt}
              className="font-semibold text-slate-200"
            >
              {formatAbsoluteTime(post.postedAt)}
            </time>
          </div>
        ) : null}
        <PostActions stats={post.stats} onReply={handleOpenReply} />
        {showComments ? (
          <PostComments
            post={post}
            comments={post.comments}
            composerRef={inlineComposerRef}
            value={inlineCommentValue}
            onValueChange={onInlineCommentChange}
            onSubmit={onInlineCommentSubmit}
            isSubmitting={isInlineCommentSubmitting}
          />
        ) : null}
      </div>
    </article>
  );
}
