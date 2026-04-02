import { OPINIONS_CORE_DATASET } from "./core";
import { OPINION_LINKS_BY_ID } from "./links";
import { OPINION_MEDIA_BY_ID } from "./media";

export const DEFAULT_OPINION_POSITIONS = [
  {
    "id": "a-favor",
    "label": "A favor"
  },
  {
    "id": "en-contra",
    "label": "En contra"
  },
  {
    "id": "neutral",
    "label": "Neutral"
  }
];

export const DEFAULT_OPINION_CONCLUSIONS = [
  {
    id: "align-sources",
    label: "Alinear las fuentes antes de publicar.",
  },
  {
    id: "define-responsibles",
    label: "Definir responsables por turno para validar incidencias.",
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
