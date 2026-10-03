/**
 * Layer 3 of the post-view contract: the purely visual class contract.
 *
 * This module owns CSS class maps and nothing else. Per the project's layering
 * rule, configuration carries classes, composition carries JSX, and hooks carry
 * derivation — so no renderer function, no entity field and no callback belongs
 * in this file.
 *
 * Two variants exist because a post is rendered in two different densities:
 *
 * - `card`: the feed/list row, using the post card stylesheet.
 * - `detailRow`: the compact row used by the detail panel primary block and by
 *   every extra page row.
 *
 * Both were previously hand-assembled at three separate call sites, which is how
 * the detail row drifted into hardcoding the media grid classes and the action
 * list type. Assembling them once here keeps the variants symmetric.
 *
 * @module posts/shared/postViewStyles
 */

import cardStyles from "../postCard/PostCard.module.css";
import detailRowStyles from "../detailPanel/parts/PostDetailRow/PostDetailRow.module.css";
import {
  avatarClasses,
  headerClasses,
  secondaryMetaClasses,
} from "../postCard/postStyleContract";

/**
 * Supported post view variants.
 * @type {Readonly<{CARD: string, DETAIL_ROW: string}>}
 */
export const POST_VIEW_VARIANT = Object.freeze({
  CARD: "card",
  DETAIL_ROW: "detailRow",
});

/**
 * Media grid classes for the feed/list row.
 * @returns {object} Media class contract.
 */
function buildCardMediaClasses() {
  return {
    container: cardStyles.media,
    containerGrid: cardStyles.mediaGridContainer,
    singleMedia: `${cardStyles.mediaButton} ${cardStyles.singleMedia}`.trim(),
    singleMediaButton: `${cardStyles.mediaButton} ${cardStyles.singleMedia}`.trim(),
    mediaGrid: cardStyles.mediaGrid,
    mediaGridItem: cardStyles.mediaGridItem,
    mediaGridButton: `${cardStyles.mediaButton} ${cardStyles.mediaGridButton}`.trim(),
    mediaGridCountClass: (count) => cardStyles[`mediaGridCount${count}`],
  };
}

/**
 * Media grid classes for the compact detail row.
 *
 * `singleMedia` and `singleMediaButton` are intentionally different here. The
 * grid wraps a lone video in `singleMedia`, which must stay free of the button
 * styles; only the lone-image button needs both classes. Keeping that asymmetry
 * is why this table is written out rather than derived from the card's.
 *
 * @returns {object} Media class contract.
 */
function buildDetailRowMediaClasses() {
  return {
    container: detailRowStyles.miniMedia,
    containerGrid: "",
    singleMedia: detailRowStyles.miniMediaSingle,
    singleMediaButton: `${detailRowStyles.miniMediaButton} ${detailRowStyles.miniMediaSingle}`.trim(),
    mediaGrid: detailRowStyles.miniMediaGrid,
    mediaGridItem: detailRowStyles.miniMediaItem,
    mediaGridButton: detailRowStyles.miniMediaButton,
    mediaGridCountClass: (count) => detailRowStyles[`miniMediaGridCount${count}`],
  };
}

/**
 * Per-variant class tables.
 *
 * The key sets are identical across variants by construction, which is what
 * makes a single renderer able to serve both.
 */
const VARIANT_STYLES = {
  [POST_VIEW_VARIANT.CARD]: {
    root: cardStyles.card,
    rootInteractive: cardStyles.cardInteractive,
    headerRow: "",
    menuWrapper: cardStyles.menuWrapper,
    body: cardStyles.body,
    bodyText: cardStyles.bodyText,
    actionsRow: cardStyles.actionsRow,
    absoluteTimeLabel: "",
    pageCountText: secondaryMetaClasses.pages,
    headerClasses,
    avatarClasses,
    mediaClasses: buildCardMediaClasses(),
  },
  [POST_VIEW_VARIANT.DETAIL_ROW]: {
    root: detailRowStyles.miniBlock,
    rootInteractive: "",
    headerRow: detailRowStyles.miniHeaderRow,
    menuWrapper: detailRowStyles.miniMenuWrapper,
    body: detailRowStyles.miniBlock,
    bodyText: detailRowStyles.miniText,
    actionsRow: detailRowStyles.miniActionsRow,
    absoluteTimeLabel: detailRowStyles.miniAbsoluteTime,
    pageCountText: secondaryMetaClasses.pages,
    headerClasses,
    avatarClasses,
    mediaClasses: buildDetailRowMediaClasses(),
  },
};

/**
 * Class keys that must resolve to a truthy value for a variant to be usable.
 *
 * Header and avatar classes are always required because `PostItemHeader`
 * destructures them. Media container classes are required for any variant that
 * can render a grid.
 */
const REQUIRED_KEYS = [
  "root",
  "menuWrapper",
  "body",
  "bodyText",
  "actionsRow",
  "headerClasses.container",
  "headerClasses.avatarButton",
  "headerClasses.metaWrapper",
  "headerClasses.primaryRow",
  "headerClasses.secondaryRow",
  "headerClasses.authorButton",
  "headerClasses.displayName",
  "headerClasses.handle",
  "headerClasses.time",
  "avatarClasses.avatarClassName",
  "avatarClasses.avatarImageClassName",
  "avatarClasses.avatarInitialsClassName",
  "mediaClasses.container",
  "mediaClasses.mediaGrid",
  "mediaClasses.mediaGridItem",
  "mediaClasses.mediaGridButton",
];

/**
 * Reads a possibly-dotted key path.
 *
 * @param {object} source Object to read from.
 * @param {string} path Dotted key path.
 * @returns {*} Value at the path, or undefined.
 */
function readPath(source, path) {
  return path.split(".").reduce(
    (accumulator, key) => (accumulator == null ? accumulator : accumulator[key]),
    source
  );
}

/**
 * Lists the required class keys a variant is missing.
 *
 * Exported so a style contract can be asserted in tests instead of being
 * reported through a development-only console warning during render.
 *
 * @param {string} variant Post view variant.
 * @returns {Array<string>} Missing dotted key paths.
 */
export function listMissingPostViewStyleKeys(variant = POST_VIEW_VARIANT.CARD) {
  const styles = VARIANT_STYLES[variant];
  if (!styles) {
    return [...REQUIRED_KEYS];
  }

  return REQUIRED_KEYS.filter((key) => !readPath(styles, key));
}

/**
 * Resolves a variant's normalized class contract.
 *
 * This replaces the old `validatePostStylesContract` render-time guard: the
 * contract is assembled once at module scope, so an incomplete variant is a
 * test-detectable defect instead of a runtime warning.
 *
 * @param {string} [variant=POST_VIEW_VARIANT.CARD] Post view variant.
 * @returns {object} Normalized class contract.
 */
export function resolvePostViewStyles(variant = POST_VIEW_VARIANT.CARD) {
  return VARIANT_STYLES[variant] ?? VARIANT_STYLES[POST_VIEW_VARIANT.CARD];
}

/**
 * Reports whether every variant satisfies the shared class contract.
 *
 * @returns {Array<{variant: string, missing: Array<string>}>} Per-variant gaps.
 */
export function listPostViewStyleGaps() {
  return Object.values(POST_VIEW_VARIANT)
    .map((variant) => ({
      variant,
      missing: listMissingPostViewStyleKeys(variant),
    }))
    .filter(({ missing }) => missing.length > 0);
}

export default resolvePostViewStyles;
