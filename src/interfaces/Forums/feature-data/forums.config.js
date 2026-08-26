/**
 * Top-level tab descriptors for the Forums interface.
 *
 * The visible labels are resolved by components through i18n, keeping this file
 * as the stable id/source contract for navigation and filtering.
 */
export const FORUMS_MAIN_TABS = [
  { id: "home", labelKey: "forums.mainTabs.home", fallbackLabel: "Home" },
  { id: "my-forums", labelKey: "forums.mainTabs.myForums", fallbackLabel: "My forums" },
  { id: "suggested", labelKey: "forums.mainTabs.suggested", fallbackLabel: "Suggested" },
];

/**
 * Topic filters mapped to repository source tabs.
 *
 * `id` is the UI selection id; `sourceTab` is the repository bucket used to
 * hydrate forum lists. They can differ when routing or copy changes, so both
 * fields are kept explicit.
 */
export const FORUMS_TOPIC_FILTERS = [
  { id: "para-ti", labelKey: "forums.topicFilters.forYou", fallbackLabel: "For you", sourceTab: "for-you" },
  { id: "tecnologia", labelKey: "forums.topicFilters.technology", fallbackLabel: "Technology", sourceTab: "technology" },
  { id: "economia", labelKey: "forums.topicFilters.economy", fallbackLabel: "Economy", sourceTab: "economy" },
  { id: "ciencia", labelKey: "forums.topicFilters.science", fallbackLabel: "Science", sourceTab: "science" },
  { id: "medioambiente", labelKey: "forums.topicFilters.environment", fallbackLabel: "Environment", sourceTab: "environment" },
  { id: "movilidad", labelKey: "forums.topicFilters.mobility", fallbackLabel: "Movility", sourceTab: "mobility" },
  { id: "arte", labelKey: "forums.topicFilters.art", fallbackLabel: "Art", sourceTab: "art" },
  { id: "politica", labelKey: "forums.topicFilters.politics", fallbackLabel: "Politics", sourceTab: "politics" },
  { id: "entretenimiento", labelKey: "forums.topicFilters.entertainment", fallbackLabel: "Entertainment", sourceTab: "entertainment" },
  { id: "moda", labelKey: "forums.topicFilters.fashion", fallbackLabel: "Fashion", sourceTab: "fashion" },
  { id: "deportes", labelKey: "forums.topicFilters.sports", fallbackLabel: "Sports", sourceTab: "sports" },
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
