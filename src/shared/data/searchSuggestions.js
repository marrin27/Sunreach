// Conjunto de sugerencias utilizadas por la experiencia de búsqueda tanto en
// la vista de Explorar como en los atajos del aside. Reutilizar este módulo
// asegura que todos los puntos de entrada compartan las mismas acciones y
// perfiles destacados.
import { searchPeopleResults } from "./searchPeople";

export const searchSuggestionQuickActions = [
  {
    id: "current-query",
    icon: "fa-magnifying-glass",
    labelTemplate: "Buscar \"{query}\"",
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

export const searchSuggestionProfiles = searchPeopleResults.slice(0, 4);
