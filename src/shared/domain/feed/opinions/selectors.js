import { OPINIONS_DATASET } from "./dataset";
import { hydrateOpinion } from "./hydration";
import { normalizeProfileHandle } from "../../../repositories/profileRepository";

const OPINIONS_INDEX = new Map(
  OPINIONS_DATASET.map((opinion) => [opinion.id, hydrateOpinion(opinion)])
);

export function getOpinionsByForumId(forumId) {
  if (!forumId) {
    return [];
  }

  return Array.from(OPINIONS_INDEX.values())
    .filter((opinion) => opinion.forumId === forumId)
    .sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());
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
    .sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());
}

export function getOpinionById(opinionId) {
  if (!opinionId) {
    return null;
  }

  return OPINIONS_INDEX.get(opinionId) ?? null;
}
