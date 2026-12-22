/**
 * Matches `@handle` mentions: the `@` must start the text or follow a character
 * that cannot belong to a word, so e-mail addresses are not mentions.
 */
const MENTION_PATTERN = /(^|[^A-Za-z0-9_@])(@[A-Za-z0-9_]+)/g;

/**
 * Splits text into plain and mention segments.
 *
 * @param {string} text Raw text.
 * @returns {Array<{type: "text"|"mention", value: string}>} Segments in order.
 */
export function splitMentions(text) {
  const value = String(text ?? "");
  const segments = [];
  let cursor = 0;

  for (const match of value.matchAll(MENTION_PATTERN)) {
    const mentionStart = match.index + match[1].length;
    if (mentionStart > cursor) segments.push({ type: "text", value: value.slice(cursor, mentionStart) });
    segments.push({ type: "mention", value: match[2] });
    cursor = mentionStart + match[2].length;
  }

  if (cursor < value.length) segments.push({ type: "text", value: value.slice(cursor) });
  return segments;
}
