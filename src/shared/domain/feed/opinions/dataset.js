import { OPINIONS_CORE_DATASET } from "./core";
import { OPINION_LINKS_BY_ID } from "./links";
import { OPINION_MEDIA_BY_ID } from "./media";

export const DEFAULT_OPINION_POSITIONS = [
  {
    "id": "a-favor",
    "labelKey": "feed.opinions.positions.favor"
  },
  {
    "id": "en-contra",
    "labelKey": "feed.opinions.positions.against"
  },
  {
    "id": "neutral",
    "labelKey": "feed.opinions.positions.neutral"
  }
];

export const DEFAULT_OPINION_CONCLUSIONS = [
  {
    id: "align-sources",
    labelKey: "feed.conclusions.alignSources"
  },
  {
    id: "define-responsibles",
    labelKey: "feed.conclusions.defineResponsibles"
  }
];

export const OPINIONS_DATASET = OPINIONS_CORE_DATASET.map((opinion) => {
  const hasMedia = Object.prototype.hasOwnProperty.call(OPINION_MEDIA_BY_ID, opinion.id);
  const hasLinks = Object.prototype.hasOwnProperty.call(OPINION_LINKS_BY_ID, opinion.id);

  return {
    ...opinion,
    ...(hasMedia ? { media: OPINION_MEDIA_BY_ID[opinion.id] } : {}),
    ...(hasLinks ? { links: OPINION_LINKS_BY_ID[opinion.id] } : {}),
  };
});
