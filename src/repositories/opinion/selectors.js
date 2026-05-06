import { OPINIONS_DATASET } from "../../mockData/feed/opinions";
import { normalizeProfileHandle } from "../profile/normalizers";
import { hydrateOpinion } from "./hydration";
import { toNewsTimestamp } from "../shared/dateContract";

const OPINIONS_INDEX = new Map(
  OPINIONS_DATASET.map((opinion) => [opinion.id, hydrateOpinion(opinion)])
);

export function getOpinionsByForumId(forumId) {
  if (!forumId) {
    return [];
  }

  return Array.from(OPINIONS_INDEX.values())
    .filter((opinion) => opinion.forumId === forumId)
    .sort((a, b) => toNewsTimestamp(b) - toNewsTimestamp(a));
}

export function getOpinionsByProfileHandle(profileHandle) {
  if (!profileHandle) {
    return [];
  }

  const normalizedHandle = normalizeProfileHandle(profileHandle);

  return Array.from(OPINIONS_INDEX.values())
    .filter((opinion) => {
      const opinionHandle = normalizeProfileHandle(
        opinion.createdBy?.handle,
        opinion.createdBy?.id
      );
      return opinionHandle === normalizedHandle;
    })
    .sort((a, b) => toNewsTimestamp(b) - toNewsTimestamp(a));
}

export function getOpinionById(opinionId) {
  if (!opinionId) {
    return null;
  }

  return OPINIONS_INDEX.get(opinionId) ?? null;
}
