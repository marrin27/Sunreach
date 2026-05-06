/**
 * Thread utilities for comment/reply rendering and DOM manipulation.
 * 
 * Provides helper functions for:
 * - Avatar and profile resolution
 * - Comment/reply rendering helpers
 * - Class name combination
 * - Media item mapping from comments
 * - Scroll and focus management
 */

import { formatRelativeTime } from "../../../../utils/date";
import { getProfileByHandle } from "../../../../repositories/profile/selectors";
import { resolveNewsedAt } from "../../../../repositories/shared/dateContract";

/**
 * Initials for current/authenticated user in threads.
 * @type {string}
 */
export const CURRENT_USER_INITIALS = "TU";

/**
 * Avatar URL for current/authenticated user in threads.
 * @type {string}
 */
export const CURRENT_USER_AVATAR_URL = "";

/**
 * Empty array constant for reply collections to avoid unnecessary allocations.
 * @type {Array}
 */
export const EMPTY_REPLIES = [];

/**
 * Combines multiple class names, filtering out falsy values.
 * 
 * @param {...any} classes - Class names (strings, booleans, etc.)
 * @returns {string} Space-separated class names (falsy values removed)
 * 
 * @example
 * combineClassNames("text-lg", isActive && "active", undefined) // "text-lg active"
 */
export function combineClassNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

/**
 * Resolves avatar initials from provided data or derives from displayName/handle.
 * 
 * Priority: initials param > displayName > handle
 * Returns up to 2 characters, uppercase.
 * 
 * @param {string} [initials] - Provided initials
 * @param {string} [displayName] - Full display name
 * @param {string} [handle] - User handle (@username or username)
 * @returns {string} 2-character initials or "??" if no data provided
 * 
 * @example
 * resolveAvatarInitials("AB", undefined, undefined) // "AB"
 * resolveAvatarInitials(undefined, "John Doe", undefined) // "JD"
 * resolveAvatarInitials(undefined, undefined, "@john") // "JO"
 */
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

/**
 * Resolves profile data for a comment/reply entry.
 * 
 * Fetches full profile data from handle, falls back to entry if not found.
 * 
 * @param {Object} [entry] - Entry with at least { handle }
 * @returns {Object|null} Full profile object or null
 */
export function resolveProfileForEntry(entry) {
  if (!entry) return null;
  const profile = getProfileByHandle(entry.handle, entry);
  return profile ?? entry;
}

/**
 * Builds avatar placeholder SVG URL with handle and initials.
 * 
 * Uses avatar.vercel.sh service to generate placeholder avatars.
 * 
 * @param {string} [handle] - User handle (@ prefix removed if present)
 * @param {string} [initials] - Avatar initials to display
 * @returns {string|null} Avatar SVG URL or null if no handle/initials provided
 */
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

/**
 * Parses CSS margin-like offset string into { top, bottom } values.
 * 
 * Supports CSS shorthand: "10" → {10,10}, "10 20" → {10,20}, "10 20 30" → {10,30}
 * 
 * @param {string} [marginString] - Margin string (space-separated numeric values)
 * @returns {Object} { top: number, bottom: number }
 * 
 * @example
 * parseMarginOffsets("10 20") // { top: 10, bottom: 10 }
 * parseMarginOffsets("10 20 30") // { top: 10, bottom: 30 }
 */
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

/**
 * Formats a user mention string from handle and displayName.
 * 
 * Priority: handle (with @ prefix) > displayName (with @ prefix)
 * 
 * @param {string} [handle] - User handle
 * @param {string} [displayName] - User display name
 * @returns {string} Formatted mention (@username or @displayname or "")
 */
export function formatMention(handle, displayName) {
  const h = handle?.trim();
  if (h) return h.startsWith("@") ? h : `@${h}`;

  const n = displayName?.trim();
  return n ? `@${n}` : "";
}

/**
 * Resolves relative timestamp string for a comment/entry.
 * 
 * Computes relative time from newsedAt field using formatRelativeTime,
 * falls back to entry's relativeTime property if available.
 * 
 * @param {Object} [entry] - Entry with newsedAt or relativeTime field
 * @returns {Object} { relativeTime: string, time: string }
 */
export function resolveRelativeTimestamp(entry) {
  if (!entry) {
    return { relativeTime: "", time: "" };
  }

  const sourceDate = resolveNewsedAt(entry);
  const computedRelative = sourceDate ? formatRelativeTime(sourceDate) : "";
  const normalizedRelative = computedRelative || entry.relativeTime || "";
  const normalizedTime = normalizedRelative || entry.relativeTime || "";

  return {
    relativeTime: normalizedRelative,
    time: normalizedTime,
  };
}

/**
 * Finds the nearest scrollable parent element starting from a given element.
 * 
 * Traverses DOM tree upward looking for element with overflow: auto/scroll.
 * Falls back to window if no scrollable parent found.
 * 
 * @param {HTMLElement} [start] - Starting element to traverse from
 * @returns {HTMLElement|Window} Scrollable parent or window
 */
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

/**
 * Builds a unique key for a comment or reply target.
 * 
 * Format: "commentId-replyId" for replies, "commentId" for comments
 * 
 * @param {Object} [target] - Target with commentId and optional replyId
 * @returns {string} Target key
 */
export function buildTargetKey(target) {
  return target?.replyId ? `${target.commentId}-${target.replyId}` : `${target?.commentId ?? ""}`;
}

/**
 * Extracts media items from a comment (primary + attachments).
 * 
 * Handles multiple media sources:
 * - comment.media (primary media)
 * - comment.attachments.media (additional media)
 * 
 * Returns up to 4 media items with normalized structure.
 * Supports string URLs or media objects with type, alt, poster, etc.
 * 
 * @param {Object} [comment] - Comment object with media/attachments
 * @returns {Array} Array of normalized media items (max 4)
 */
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
