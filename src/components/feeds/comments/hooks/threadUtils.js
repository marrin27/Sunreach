import { formatRelativeTime } from "../../../../shared/utils/date";
import { getProfileByHandle } from "../../../../shared/repositories/profile/selectors";
import { resolveNewsedAt } from "../../../../shared/repositories/utils/dateContract";

export const CURRENT_USER_INITIALS = "TU";
export const CURRENT_USER_AVATAR_URL = "";
export const EMPTY_REPLIES = [];

export function combineClassNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export function resolveAvatarInitials(initials, displayName, handle) {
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

export function resolveProfileForEntry(entry) {
  if (!entry) return null;
  const profile = getProfileByHandle(entry.handle, entry);
  return profile ?? entry;
}

export function buildAvatarPlaceholder(handle, initials) {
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

export function parseMarginOffsets(marginString) {
  const raw = typeof marginString === "string" ? marginString.trim() : "";
  if (!raw) {
    return { top: 0, bottom: 0 };
  }

  const parts = raw.split(/\s+/);
  const [top, horizontal, bottom] =
    parts.length === 1
      ? [parts[0], parts[0], parts[0]]
      : parts.length === 2
        ? [parts[0], parts[1], parts[0]]
        : [parts[0], parts[1], parts[2]];

  const parseValue = (value) => {
    const parsed = parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  return {
    top: parseValue(top),
    bottom: parseValue(bottom ?? horizontal ?? top),
  };
}

export function formatMention(handle, displayName) {
  const h = handle?.trim();
  if (h) return h.startsWith("@") ? h : `@${h}`;

  const n = displayName?.trim();
  return n ? `@${n}` : "";
}

export function resolveRelativeTimestamp(entry) {
  if (!entry) {
    return { relativeTime: "", time: "" };
  }

  const sourceDate = resolveNewsedAt(entry) ?? entry.time;
  const computedRelative = sourceDate ? formatRelativeTime(sourceDate) : "";
  const normalizedRelative = computedRelative || entry.relativeTime || "";
  const normalizedTime = normalizedRelative || entry.time || entry.relativeTime || "";

  return {
    relativeTime: normalizedRelative,
    time: normalizedTime,
  };
}

export function getScrollParent(start) {
  let el = start;

  while (el && el !== document.body) {
    const style = getComputedStyle(el);
    const canScroll = /(auto|scroll|overlay)/.test(style.overflowY);
    const isScrollable = canScroll && el.scrollHeight - el.clientHeight > 1;

    if (isScrollable) return el;
    el = el.parentElement;
  }

  return window;
}

export function buildTargetKey(target) {
  return target?.replyId ? `${target.commentId}-${target.replyId}` : `${target?.commentId ?? ""}`;
}

export function mapCommentMediaItems(comment) {
  if (!comment) return [];

  const mediaSources = [];

  if (comment.media) {
    const mediaUrl = typeof comment.media === "string" ? comment.media : comment.media.url;
    if (mediaUrl) {
      mediaSources.push({
        id: `${comment.id ?? "comment"}-media-main`,
        url: mediaUrl,
        alt: comment.media?.alt ?? "Contenido relacionado con el comentario",
        type: comment.media?.type ?? "image",
        poster: comment.media?.poster ?? comment.media?.thumbnail ?? comment.media?.previewUrl,
        aspectRatio: comment.media?.aspectRatio ?? null,
        objectFit: comment.media?.objectFit ?? null,
      });
    }
  }

  if (Array.isArray(comment.attachments?.media)) {
    comment.attachments.media.forEach((item, index) => {
      const url =
        (typeof item === "string" && item) ||
        item?.url ||
        item?.previewUrl ||
        item?.src ||
        item?.thumbnail;

      if (!url) return;

      mediaSources.push({
        id: item?.id ?? `${comment.id ?? "comment"}-attachment-${index}`,
        url,
        alt: item?.alt ?? "Contenido relacionado con el comentario",
        type: item?.type ?? "image",
        poster: item?.poster ?? item?.thumbnail ?? item?.previewUrl,
        aspectRatio: item?.aspectRatio ?? null,
        objectFit: item?.objectFit ?? null,
      });
    });
  }

  return mediaSources.slice(0, 4);
}
