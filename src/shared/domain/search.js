import { SEARCH_PEOPLE_BLUEPRINTS } from "./entities/search";

// Datos mock crudos para el buscador.
// La hidratación/lectura vive en `shared/repositories/searchRepository`.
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

export const SEARCH_PEOPLE_RESULTS_DATASET = SEARCH_PEOPLE_BLUEPRINTS;
