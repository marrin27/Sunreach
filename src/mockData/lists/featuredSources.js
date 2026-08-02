import { CANONICAL_USERS, normalizeCanonicalHandle } from "../canonical";
import { getInitials } from "../../utils/text";

const FEATURED_SOURCE_DESCRIPTIONS = {
  monitorciudad: "Alertas de movilidad y avisos civicos que se sincronizan con tus listas prioritarias.",
  agendacultural: "Eventos confirmados por la comunidad para completar listas tematicas.",
  datapublica: "Resumenes de datos publicos y servicios municipales listos para guardar.",
};

/**
 * Featured source handles and metadata for list-related aside rails.
 *
 * @type {Array<Object>}
 */
export const LISTS_FEATURED_SOURCES_DATASET = Object.entries(
  FEATURED_SOURCE_DESCRIPTIONS
).map(([handle, description]) => {
  const user = CANONICAL_USERS.find(
    (candidate) => normalizeCanonicalHandle(candidate.handle) === handle
  );

  return {
    id: user?.id ?? user?._id ?? handle.slice(1),
    handle: user?.handle ?? handle,
    displayName: user?.displayName ?? "",
    initials: user?.initials ?? getInitials(user?.displayName ?? user?.handle ?? handle),
    description,
  };
});
