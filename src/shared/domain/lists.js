// Datasets mock crudos para listas.
// La hidratación/normalización vive en `shared/repositories/listRepository`.
import {
  LISTS_FEATURED_SOURCE_BLUEPRINTS,
  LISTS_OVERVIEW_BLUEPRINTS,
} from "./entities/lists";

export const LISTS_OVERVIEW_DATASET = LISTS_OVERVIEW_BLUEPRINTS;
export const LISTS_FEATURED_SOURCES_DATASET = LISTS_FEATURED_SOURCE_BLUEPRINTS;
