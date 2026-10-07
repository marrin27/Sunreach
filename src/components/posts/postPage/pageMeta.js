/**
 * Shared page-count and page-ordinal rules for post surfaces.
 *
 * A post is split into a main page plus zero or more extra pages. The backend
 * contract (`post_mapper.py _prepare_post_pages`) stores `pageCount` as the
 * number of EXTRA pages only — it never includes the main page. Every rendered
 * total therefore adds 1.
 *
 * This module exists because three call sites previously implemented this rule
 * separately and drifted: the post card, the detail-panel primary row, and the
 * detail-panel page list. Centralizing it keeps the `+1` and the "hide when
 * single-page" gate identical everywhere.
 *
 * @module posts/postPage/pageMeta
 */

/**
 * Number of extra pages carried by a post, ignoring malformed input.
 *
 * @param {object|null|undefined} entity Post entity.
 * @returns {number} Extra page count, never negative.
 */
function readExtraPageCount(entity) {
  const raw = entity?.pageCount;
  if (typeof raw !== "number" || !Number.isFinite(raw)) {
    return 0;
  }
  return Math.max(0, Math.trunc(raw));
}

/**
 * Resolves the total number of pages a post renders as.
 *
 * The main page always counts, so an entity without a `pageCount` renders as a
 * single page rather than zero.
 *
 * @param {object|null|undefined} entity Post entity.
 * @returns {number} Total pages, at least 1.
 */
export function resolveTotalPageCount(entity) {
  return readExtraPageCount(entity) + 1;
}

/**
 * Builds the ordinal label for one page row, e.g. "Page 3".
 *
 * `ordinal` is 1-based and counts the main page as 1, so page rows pass
 * `index + 2`.
 *
 * @param {object} params
 * @param {Function} params.t Translation function.
 * @param {number} params.ordinal 1-based page position.
 * @returns {string} Localized ordinal label.
 */
export function resolvePageOrdinalLabel({ t, ordinal }) {
  return t(
    "post.pageNumber",
    { number: ordinal },
    `Page ${ordinal}`
  );
}

/**
 * Builds the aggregate label for a post, e.g. "3 pages".
 *
 * @param {object} params
 * @param {Function} params.t Translation function.
 * @param {number} params.totalPages Total pages.
 * @returns {string} Localized aggregate label.
 */
export function resolvePageTotalLabel({ t, totalPages }) {
  return t(
    "post.pagesCount",
    { count: totalPages },
    `${totalPages} pages`
  );
}

/**
 * Decides whether an aggregate page label should render at all.
 *
 * Single-page posts render no page metadata; the detail panel additionally
 * suppresses the aggregate when the row already carries its own ordinal label.
 *
 * @param {object} params
 * @param {number} params.totalPages Total pages.
 * @param {boolean} [params.hasOrdinalLabel=false] Whether the row shows its own
 * ordinal, which would duplicate the aggregate.
 * @returns {boolean} True when the aggregate label should render.
 */
export function shouldShowPageTotal({ totalPages, hasOrdinalLabel = false }) {
  if (hasOrdinalLabel) {
    return false;
  }
  return totalPages > 1;
}

/**
 * Resolves every page-related label for one post surface in a single call.
 *
 * Callers pass the entity plus what they already know about the row (whether it
 * owns an ordinal label) and receive back the total, both labels, and the
 * render decision. Renderers never re-derive the `+1`.
 *
 * @param {object} params
 * @param {object|null|undefined} params.entity Post entity.
 * @param {Function} params.t Translation function.
 * @param {boolean} [params.showOrdinal=false] Whether this row shows "Page N".
 * @param {number} [params.ordinal=1] 1-based page position for ordinal rows.
 * @returns {{totalPages: number, ordinalLabel: string|null, totalLabel: string,
 *   showOrdinalLabel: boolean, showTotalLabel: boolean}} Page metadata.
 */
export function resolvePageMeta({ entity, t, showOrdinal = false, ordinal = 1 }) {
  const totalPages = resolveTotalPageCount(entity);
  const ordinalLabel = showOrdinal ? resolvePageOrdinalLabel({ t, ordinal }) : null;

  return {
    totalPages,
    ordinalLabel,
    totalLabel: resolvePageTotalLabel({ t, totalPages }),
    showOrdinalLabel: Boolean(ordinalLabel),
    showTotalLabel: shouldShowPageTotal({
      totalPages,
      hasOrdinalLabel: Boolean(ordinalLabel),
    }),
  };
}

export default resolvePageMeta;
