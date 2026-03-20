// Capa de acceso a dominio: la UI consume este módulo y no el mock crudo.
import * as exploreData from "../data/explore";

export function getExploreTabs() {
  return exploreData.exploreTabs;
}

export function getExploreTimelines() {
  return exploreData.exploreTimelines;
}

export function getExploreVoiceProfiles() {
  return exploreData.exploreVoiceProfiles;
}

export function getCommunityVoices() {
  return exploreData.communityVoices;
}

export function getExploreParaTiTopTrends(limit = 3) {
  return exploreData.getExploreParaTiTopTrends(limit);
}

export const exploreTabs = exploreData.exploreTabs;
export const exploreTimelines = exploreData.exploreTimelines;
export const exploreVoiceProfiles = exploreData.exploreVoiceProfiles;
export const communityVoices = exploreData.communityVoices;
