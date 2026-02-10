// Barrel de perfiles para mantener compatibilidad de imports existentes.
// Reexporta dataset, directorio, selectores y enriquecimiento para Profile,
// Home, Explore, Listas y Notificaciones.
import { PROFILE_DATASET, CURRENT_PROFILE_HANDLE } from "./profiles/profiles.dataset";
import { enrichProfilesWithForumMemberships } from "./profiles/profiles.enrichment";

enrichProfilesWithForumMemberships(PROFILE_DATASET);

export { PROFILE_DATASET, CURRENT_PROFILE_HANDLE };
export { PROFILE_DIRECTORY } from "./profiles/profiles.directory";
export {
  normalizeProfileHandle,
  getProfileByHandle,
  hydrateProfileEntry,
} from "./profiles/profiles.selectors";
export { enrichProfilesWithForumMemberships } from "./profiles/profiles.enrichment";
