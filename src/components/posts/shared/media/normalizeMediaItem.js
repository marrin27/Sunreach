/**
 * Re-exports media normalization utilities from the application layer.
 *
 * This module exists for backward compatibility so component-layer imports
 * continue to resolve. The canonical implementations live in
 * @/application/navigation/bridges/post/media/mediaNormalizers.
 */

export {
  resolveMediaUrl,
  normalizeMediaItem,
  normalizeMediaCollection,
  buildInlineMediaItems,
  buildAggregatedViewerMediaItems,
  applyPostEntityMediaContract,
} from "@/application/navigation/bridges/post/media/mediaNormalizers";

export { normalizeMediaItem as normalizePostMediaItem } from "@/application/navigation/bridges/post/media/mediaNormalizers";
export { normalizeMediaCollection as normalizePostMediaCollection } from "@/application/navigation/bridges/post/media/mediaNormalizers";
