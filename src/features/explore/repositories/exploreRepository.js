// Capa de acceso a dominio: la UI consume este módulo y no el mock crudo.
import * as exploreData from "../../../shared/domain/explore";
import { COMMUNITY_VOICE_BLUEPRINTS } from "../../../shared/domain/communityVoices";
import { getProfileByHandle } from "../../../shared/repositories/profile/selectors";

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
  return COMMUNITY_VOICE_BLUEPRINTS.map((voice, index) => {
    const profile = getProfileByHandle(voice.handle, voice) ?? voice;

    return {
      id: `voice-${index + 1}`,
      handle: profile.handle,
      name: profile.displayName,
      displayName: profile.displayName,
      initials: profile.initials,
      avatarUrl: profile.avatarUrl ?? null,
      bio: profile.bio ?? "",
      accent: voice.accent,
    };
  });
}

export function getExploreParaTiTopTrends(limit = 3) {
  const paraTiEntries =
    exploreData.exploreTimelines["for-you"]?.entries ??
    exploreData.exploreTimelines["para-ti"]?.entries ??
    [];

  return paraTiEntries.slice(0, limit).map((trend) => ({
    id: trend.id,
    topic: trend.topic,
    meta: trend.activity ?? trend.description ?? "",
  }));
}

export const exploreTabs = exploreData.exploreTabs;
export const exploreTimelines = exploreData.exploreTimelines;
export const exploreVoiceProfiles = exploreData.exploreVoiceProfiles;
export const communityVoices = getCommunityVoices();
