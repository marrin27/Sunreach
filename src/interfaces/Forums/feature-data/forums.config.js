import { FOROS_FEATURED_SOURCES } from "../../../features/forums/repositories/forum";

export const FORUMS_MAIN_TABS = [
  { id: "home", labelKey: "forums.mainTabs.home", fallbackLabel: "Inicio" },
  { id: "my-forums", labelKey: "forums.mainTabs.myForums", fallbackLabel: "Mis foros" },
  { id: "suggested", labelKey: "forums.mainTabs.suggested", fallbackLabel: "Sugeridos" },
];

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

export const FORUM_BANNER_ASPECTS = [{ id: "banner", label: "Banner" }];

export const EMPTY_FORUM_DRAFT = {
  title: "",
  description: "",
  rules: [],
  bannerUrl: null,
  bannerPreview: null,
  bannerCrop: null,
};

export const FORUMS_FEATURED_SOURCES = FOROS_FEATURED_SOURCES;
