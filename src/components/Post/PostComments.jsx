import { useMemo, useState } from "react";

import { formatNumber, formatRelativeTime } from "../../shared/utils/date";

const CURRENT_USER_INITIALS = "TU";
const CURRENT_USER_HANDLE = "@tu_redaccion";

const baseSectionClass = "mt-6 flex flex-col gap-6 rounded-3xl bg-slate-900/40 p-6";

function CommentItem({ comment }) {
  const replies = useMemo(
    () => (comment.replies ?? []).map((reply) => ({
      ...reply,
      relativeTime: reply.time ?? formatRelativeTime(reply.postedAt),
    })),
    [comment.replies]
  );

  return (
    <li className="flex gap-4">
      <span className="mt-1 inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand-primary/20 text-sm font-semibold uppercase text-brand-primary">
        {comment.initials}
      </span>
      <div className="flex flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-baseline gap-2 text-sm text-slate-400">
          <span className="font-semibold text-white">{comment.displayName}</span>
          <span>{comment.handle}</span>
          <span aria-hidden="true">·</span>
          <span>{comment.time}</span>
        </div>
        <p className="text-sm leading-relaxed text-slate-100">{comment.text}</p>
        {(comment.likes ?? 0) + (comment.dislikes ?? 0) > 0 ? (
          <div className="inline-flex items-center gap-4 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1">
              <i className="fa-solid fa-thumbs-up text-brand-primary" aria-hidden="true"></i>
              {formatNumber(comment.likes)}
            </span>
            <span className="inline-flex items-center gap-1">
              <i className="fa-solid fa-thumbs-down text-brand-primary" aria-hidden="true"></i>
              {formatNumber(comment.dislikes)}
            </span>
          </div>
        ) : null}

        {replies.length ? (
          <ul className="mt-4 space-y-4 border-l border-slate-800/60 pl-4">
            {replies.map((reply) => (
              <li key={reply.id} className="flex gap-3">
                <span className="mt-1 inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-brand-primary/20 text-xs font-semibold uppercase text-brand-primary">
                  {reply.initials ?? CURRENT_USER_INITIALS}
                </span>
                <div className="flex flex-1 flex-col gap-1">
                  <div className="flex flex-wrap items-baseline gap-2 text-xs text-slate-400">
                    <span className="font-semibold text-white">{reply.displayName}</span>
                    <span>{reply.handle ?? CURRENT_USER_HANDLE}</span>
                    <span aria-hidden="true">·</span>
                    <span>{reply.relativeTime}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-100">{reply.text}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </li>
  );
}

export default function PostComments({
  post,
  comments = [],
  composerRef,
  value,
  onValueChange,
  onSubmit,
  isSubmitting = false,
}) {
  const [internalValue, setInternalValue] = useState("");
  const commentValue = typeof value === "string" ? value : internalValue;
  const totalReplies = useMemo(
    () => comments.reduce((acc, comment) => acc + (comment.replies?.length ?? 0), 0),
    [comments]
  );

  const handleChange = (event) => {
    const nextValue = event.target.value;
    if (typeof onValueChange === "function") {
      onValueChange(nextValue);
    } else {
      setInternalValue(nextValue);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = commentValue.trim();
    if (!trimmed) {
      return;
    }

    if (typeof onSubmit === "function") {
      onSubmit(trimmed, post);
    }

    if (typeof onValueChange === "function") {
      onValueChange("");
    } else {
      setInternalValue("");
    }
  };

  return (
    <section className={baseSectionClass} aria-label="Comentarios">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-white">Comentarios</h3>
          <p className="text-sm text-slate-400">
            {formatNumber(comments.length)} respuestas · {formatNumber(totalReplies)} réplicas
          </p>
        </div>
      </header>

      <form className="flex items-start gap-3" onSubmit={handleSubmit}>
        <span className="mt-1 inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand-primary text-sm font-semibold uppercase text-white">
          {CURRENT_USER_INITIALS}
        </span>
        <div className="flex flex-1 flex-col gap-3">
          <textarea
            ref={composerRef}
            className="min-h-[96px] w-full resize-y rounded-2xl border border-slate-800/70 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/60"
            placeholder="Comparte tu opinión sobre esta noticia"
            value={commentValue}
            onChange={handleChange}
          ></textarea>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              className="btn btn-outline-light btn-sm"
              onClick={() => {
                if (typeof onValueChange === "function") {
                  onValueChange("");
                } else {
                  setInternalValue("");
                }
              }}
              disabled={!commentValue.trim() || isSubmitting}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={!commentValue.trim() || isSubmitting}
            >
              {isSubmitting ? "Publicando..." : "Comentar"}
            </button>
          </div>
        </div>
      </form>

      {comments.length ? (
        <ul className="space-y-6">
          {comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} />
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-dashed border-slate-800/60 bg-slate-900/30 px-4 py-6 text-center text-sm text-slate-400">
          Aún no hay comentarios. ¡Sé la primera persona en opinar!
        </p>
      )}
    </section>
  );
}
