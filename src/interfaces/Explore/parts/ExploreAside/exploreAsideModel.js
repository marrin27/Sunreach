import { getInitials } from "@/utils/text";

/**
 * Maps community voices into aside source panel items.
 *
 * @param {Array<Object>} communityVoices - Community voice entities.
 * @returns {Array<Object>} Featured source projections.
 */
export function mapCommunityVoicesToSources(communityVoices) {
  if (!Array.isArray(communityVoices)) {
    return [];
  }

  return communityVoices.map((voice) => ({
    id: voice.id,
    displayName: voice.name,
    handle: voice.handle,
    initials: getInitials(voice.name),
    bio: voice.bio,
  }));
}