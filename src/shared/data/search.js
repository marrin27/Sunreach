import { getProfileByHandle } from "./profiles";
import { SEARCH_PEOPLE_BLUEPRINTS } from "./entities/search";

// Datos compartidos para construir las sugerencias y resultados del buscador.
// Centralizar la información garantiza que tanto la vista de Explorar como los
// buscadores situados en los paneles laterales muestren exactamente el mismo
// contenido y comportamiento.
export const SEARCH_SUGGESTION_QUICK_ACTIONS = [
  {
    id: "current-query",
    icon: "fa-magnifying-glass",
    labelTemplate: 'Buscar "{query}"',
    queryTemplate: "{query}",
  },
  {
    id: "hashtag-query",
    icon: "fa-hashtag",
    labelTemplate: "#{query}",
    queryTemplate: "#{query}",
  },
  {
    id: "profile-query",
    icon: "fa-user",
    labelTemplate: "Personas que coinciden con {query}",
    queryTemplate: "{query}",
  },
];

const hydrateSearchPerson = (entry) => {
  const profile = getProfileByHandle(entry.handle, entry) ?? entry;

  return {
    id: profile.id ?? entry.handle,
    name: profile.displayName,
    displayName: profile.displayName,
    handle: profile.handle,
    initials: profile.initials,
    avatarUrl: profile.avatarUrl ?? null,
    avatarColor: profile.avatarColor,
    role: entry.role,
    bio: entry.bio ?? profile.bio ?? "",
  };
};

export const SEARCH_PEOPLE_RESULTS_BASE = SEARCH_PEOPLE_BLUEPRINTS;

// Colección de perfiles empleados tanto en los resultados como en las
// sugerencias contextuales del buscador global.
export const SEARCH_PEOPLE_RESULTS = SEARCH_PEOPLE_RESULTS_BASE.map(hydrateSearchPerson);

// Subconjunto de perfiles utilizado para poblar el listado de sugerencias del
// buscador. Se replica la lógica de la vista de Explorar para conservar la
// consistencia visual y funcional entre interfaces.
export const SEARCH_SUGGESTION_PROFILES = SEARCH_PEOPLE_RESULTS.slice(0, 4);
