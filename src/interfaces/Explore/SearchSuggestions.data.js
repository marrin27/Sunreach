// Datos de apoyo para el menú contextual de sugerencias de búsqueda.
// Se define un conjunto de atajos dinámicos y perfiles destacados que
// aparecerán en la lista desplegable inspirada en X/Twitter.
import { searchPeopleResults } from "./SearchResults/SearchResults.data";

// Los atajos dinámicos añaden iconos y plantillas de texto reutilizables para
// transformar el término actual en distintas variantes de búsqueda.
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

// Reutilizamos los mismos perfiles ficticios que en los resultados para
// garantizar coherencia entre el menú contextual y la vista dedicada.
export const searchSuggestionProfiles = searchPeopleResults.slice(0, 4);
