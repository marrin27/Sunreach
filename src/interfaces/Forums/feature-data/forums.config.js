import { FOROS_FEATURED_SOURCES } from "../../../features/forums/repositories";

/**
 * Top-level tab descriptors for the Forums interface.
 *
 * The visible labels are resolved by components through i18n, keeping this file
 * as the stable id/source contract for navigation and filtering.
 */
export const FORUMS_MAIN_TABS = [
  { id: "home", labelKey: "forums.mainTabs.home", fallbackLabel: "Inicio" },
  { id: "my-forums", labelKey: "forums.mainTabs.myForums", fallbackLabel: "Mis foros" },
  { id: "suggested", labelKey: "forums.mainTabs.suggested", fallbackLabel: "Sugeridos" },
];

/**
 * Topic filters mapped to repository source tabs.
 *
 * `id` is the UI selection id; `sourceTab` is the repository bucket used to
 * hydrate forum lists. They can differ when routing or copy changes, so both
 * fields are kept explicit.
 */
export const FORUMS_TOPIC_FILTERS = [
  { id: "para-ti", labelKey: "forums.topicFilters.forYou", fallbackLabel: "Para ti", sourceTab: "para-ti" },
  { id: "tecnologia", labelKey: "forums.topicFilters.technology", fallbackLabel: "Tecnología", sourceTab: "tecnologia" },
  { id: "economia", labelKey: "forums.topicFilters.economy", fallbackLabel: "Economía", sourceTab: "economia" },
  { id: "ciencia", labelKey: "forums.topicFilters.science", fallbackLabel: "Ciencia", sourceTab: "ciencia" },
  { id: "medioambiente", labelKey: "forums.topicFilters.environment", fallbackLabel: "Medioambiente", sourceTab: "medioambiente" },
  { id: "movilidad", labelKey: "forums.topicFilters.mobility", fallbackLabel: "Movilidad", sourceTab: "movilidad" },
  { id: "arte", labelKey: "forums.topicFilters.art", fallbackLabel: "Arte", sourceTab: "arte" },
  { id: "politica", labelKey: "forums.topicFilters.politics", fallbackLabel: "Política", sourceTab: "politica" },
  { id: "entretenimiento", labelKey: "forums.topicFilters.entertainment", fallbackLabel: "Entretenimiento", sourceTab: "entretenimiento" },
  { id: "moda", labelKey: "forums.topicFilters.fashion", fallbackLabel: "Moda", sourceTab: "moda" },
  { id: "deportes", labelKey: "forums.topicFilters.sports", fallbackLabel: "Deportes", sourceTab: "deportes" },
];

/**
 * Aspect options available when cropping forum banner images.
 */
export const FORUM_BANNER_ASPECTS = [{ id: "banner", label: "Banner" }];

/**
 * Empty draft used whenever the forum editor opens in create mode.
 */
export const EMPTY_FORUM_DRAFT = {
  title: "",
  description: "",
  rules: [],
  bannerUrl: null,
  bannerPreview: null,
  bannerCrop: null,
};

/**
 * Featured sources shown in the Forums aside, re-exported from the repository
 * so the interface does not duplicate mock backend data.
 */
export const FORUMS_FEATURED_SOURCES = FOROS_FEATURED_SOURCES;
