// Datos de apoyo para el menú contextual de sugerencias de búsqueda.
// Se define un conjunto de atajos dinámicos y perfiles destacados que
// aparecerán en la lista desplegable inspirada en X/Twitter.
import {
  SEARCH_SUGGESTION_PROFILES,
  SEARCH_SUGGESTION_QUICK_ACTIONS,
} from "../../../shared/repositories/searchRepository";

// Los atajos dinámicos añaden iconos y plantillas de texto reutilizables para
// transformar el término actual en distintas variantes de búsqueda.
export const searchSuggestionQuickActions = SEARCH_SUGGESTION_QUICK_ACTIONS;

// Reutilizamos los mismos perfiles ficticios que en los resultados para
// garantizar coherencia entre el menú contextual y la vista dedicada.
export const searchSuggestionProfiles = SEARCH_SUGGESTION_PROFILES;
