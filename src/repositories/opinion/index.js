/**
 * Public barrel for opinion repository.
 *
 * Exports canonical opinion queries and hydration functions.
 */

export {
  getAllOpinions,
  getOpinionsByForumId,
  getOpinionsByUserHandle,
  getOpinionById,
} from "./selectors";
export * from "./hydration";
export * from "./normalizers";
