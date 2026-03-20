// Capa de acceso a dominio: aísla las consultas de opiniones del dataset mock.
import * as opinionsData from "../data/opinions";

export function getOpinionsByForumId(forumId) {
  return opinionsData.getOpinionsByForumId(forumId);
}

export function getOpinionsByProfileHandle(profileHandle) {
  return opinionsData.getOpinionsByProfileHandle(profileHandle);
}

export function getOpinionById(opinionId) {
  return opinionsData.getOpinionById(opinionId);
}
