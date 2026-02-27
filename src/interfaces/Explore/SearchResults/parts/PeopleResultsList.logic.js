import { getInitials } from "../../../../shared/utils/trends";
import { getProfileByHandle } from "../../../../shared/data/profiles";

export function resolvePersonProfile(person) {
  const fallbackProfile = {
    displayName: person.name,
    handle: person.handle,
    initials: getInitials(person.name),
  };

  const resolvedProfile = getProfileByHandle(person.handle, fallbackProfile);

  return {
    fallbackProfile,
    resolvedProfile: resolvedProfile ?? fallbackProfile,
  };
}
