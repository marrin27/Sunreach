// Capa de acceso a dominio: aísla las consultas de opiniones del dataset mock.
export {
  resolveAmaQuestions,
  resolveOpinionConclusions,
  resolveOpinionPositions,
} from "./opinion/normalizers";
export { hydrateOpinion } from "./opinion/hydration";
export { getOpinionById, getOpinionsByForumId, getOpinionsByProfileHandle } from "./opinion/selectors";
