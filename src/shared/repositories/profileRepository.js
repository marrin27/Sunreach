// Capa de acceso a dominio para perfiles.
export {
  createProfileRef,
  CURRENT_PROFILE_HANDLE,
  findProfileByHandle,
  findProfileById,
  getAllProfiles,
  getProfileByHandle,
  hasProfileHandle,
  hydrateProfileEntry,
  normalizeProfileHandle,
  profileExists,
} from "../domain/profiles";
