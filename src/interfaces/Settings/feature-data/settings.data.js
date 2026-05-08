import { getExploreParaTiTopTrends } from "../../../features/explore/repositories/exploreRepository";
import { LISTS_FEATURED_SOURCES } from "../../../features/lists/repositories/listRepository";

/**
 * Top-level Settings sections.
 *
 * Labels remain translation keys because the controller hydrates them with the
 * active locale before rendering.
 *
 * @type {Array<Object>}
 */
export const SETTINGS_MENU = [
  { id: "account", labelKey: "settings.menu.account", icon: "fa-regular fa-user" },
  { id: "privacy", labelKey: "settings.menu.privacy", icon: "fa-solid fa-lock" },
  {
    id: "notifications",
    labelKey: "settings.menu.notifications",
    icon: "fa-regular fa-bell",
  },
  {
    id: "moderation",
    labelKey: "settings.menu.moderation",
    icon: "fa-solid fa-shield-halved",
  },
  { id: "content", labelKey: "settings.menu.content", icon: "fa-regular fa-window-maximize" },
  { id: "appearance", labelKey: "settings.menu.appearance", icon: "fa-solid fa-desktop" },
  {
    id: "accessibility",
    labelKey: "settings.menu.accessibility",
    icon: "fa-solid fa-universal-access",
  },
  { id: "languages", labelKey: "settings.menu.languages", icon: "fa-solid fa-language" },
  { id: "help", labelKey: "settings.menu.help", icon: "fa-regular fa-circle-question" },
  { id: "about", labelKey: "settings.menu.about", icon: "fa-regular fa-message" },
];

/**
 * Controls grouped by Settings section.
 *
 * Static values and defaults are data contracts consumed by the controller to
 * build local settings state and render each control type uniformly.
 *
 * @type {Record<string, Array<Object>>}
 */
export const SETTINGS_BY_SECTION = {
  account: [
    { id: "private-profile", labelKey: "settings.items.privateProfile", type: "toggle", defaultValue: false },
    { id: "activity-status", labelKey: "settings.items.activityStatus", type: "toggle", defaultValue: true },
  ],
  privacy: [
    { id: "two-factor-auth", labelKey: "settings.items.twoFactorAuth", type: "toggle", defaultValue: true },
    {
      id: "content-visibility",
      labelKey: "settings.items.contentVisibility",
      type: "select",
      defaultValue: "followers",
      options: [
        { id: "everyone", labelKey: "settings.options.everyone" },
        { id: "followers", labelKey: "settings.options.followers" },
        { id: "nobody", labelKey: "settings.options.nobody" },
      ],
    },
  ],
  notifications: [
    {
      id: "mentions-notifications",
      labelKey: "settings.items.mentionsNotifications",
      type: "toggle",
      defaultValue: true,
    },
    {
      id: "digest-frequency",
      labelKey: "settings.items.digestFrequency",
      type: "select",
      defaultValue: "daily",
      options: [
        { id: "off", labelKey: "settings.options.off" },
        { id: "daily", labelKey: "settings.options.daily" },
        { id: "twice", labelKey: "settings.options.twice" },
      ],
    },
  ],
  moderation: [
    {
      id: "hidden-content-preference",
      labelKey: "settings.items.hiddenContentPreference",
      type: "select",
      defaultValue: "warn",
      options: [
        { id: "warn", labelKey: "settings.options.warn" },
        { id: "hide", labelKey: "settings.options.hide" },
        { id: "show", labelKey: "settings.options.show" },
      ],
    },
    {
      id: "manage-muted-content",
      labelKey: "settings.items.manageMutedContent",
      type: "drilldown",
      defaultValue: null,
    },
    {
      id: "manage-muted-accounts",
      labelKey: "settings.items.manageMutedAccounts",
      type: "drilldown",
      defaultValue: null,
    },
    {
      id: "manage-muted-forums",
      labelKey: "settings.items.manageMutedForums",
      type: "drilldown",
      defaultValue: null,
    },
    {
      id: "manage-blocked-accounts",
      labelKey: "settings.items.manageBlockedAccounts",
      type: "drilldown",
      defaultValue: null,
    },
    {
      id: "manage-blocked-forums",
      labelKey: "settings.items.manageBlockedForums",
      type: "drilldown",
      defaultValue: null,
    },
    {
      id: "manage-blocked-words",
      labelKey: "settings.items.manageBlockedWords",
      type: "drilldown",
      defaultValue: null,
    },
  ],
  content: [
    { id: "autoplay-video", labelKey: "settings.items.autoplayVideo", type: "toggle", defaultValue: false },
    { id: "sensitive-media", labelKey: "settings.items.sensitiveMedia", type: "toggle", defaultValue: false },
  ],
  appearance: [
    {
      id: "theme",
      labelKey: "settings.items.theme",
      type: "buttonGroup",
      defaultValue: "system",
      options: [
        { id: "system", labelKey: "settings.options.system", icon: "fa-solid fa-circle-half-stroke" },
        { id: "light", labelKey: "settings.options.light", icon: "fa-solid fa-sun" },
        { id: "dark", labelKey: "settings.options.dark", icon: "fa-solid fa-moon" },
      ],
    },
    {
      id: "font-size",
      labelKey: "settings.items.fontSize",
      type: "buttonGroup",
      defaultValue: "medium",
      options: [
        { id: "small", labelKey: "settings.options.small" },
        { id: "medium", labelKey: "settings.options.medium" },
        { id: "large", labelKey: "settings.options.large" },
      ],
    },
  ],
  accessibility: [
    { id: "reduce-motion", labelKey: "settings.items.reduceMotion", type: "toggle", defaultValue: false },
    { id: "high-contrast", labelKey: "settings.items.highContrast", type: "toggle", defaultValue: false },
  ],
  languages: [
    {
      id: "interface-language",
      labelKey: "settings.items.interfaceLanguage",
      type: "select",
      defaultValue: "es",
      options: [
        { id: "es", labelKey: "settings.options.es" },
        { id: "en", labelKey: "settings.options.en" },
        { id: "fr", labelKey: "settings.options.fr" },
      ],
    },
    {
      id: "translation-preferences",
      labelKey: "settings.items.translationPreferences",
      type: "drilldown",
      defaultValue: null,
    },
  ],
  help: [
    {
      id: "help-center",
      labelKey: "settings.items.helpCenter",
      type: "select",
      defaultValue: "general",
      options: [
        { id: "general", labelKey: "settings.options.general" },
        { id: "account", labelKey: "settings.options.account" },
        { id: "security", labelKey: "settings.options.security" },
      ],
    },
  ],
  about: [
    {
      id: "app-version",
      labelKey: "settings.items.appVersion",
      type: "static",
      value: "Noticias 24/7 · v1.0.0",
    },
  ],
};

/**
 * Secondary settings panels opened from drilldown controls.
 *
 * Drilldowns share the same control shape as top-level sections so the UI can
 * render both levels through one hydration path.
 *
 * @type {Record<string, Object>}
 */
export const SETTINGS_DRILLDOWN = {
  "manage-muted-content": {
    id: "manage-muted-content",
    titleKey: "settings.items.manageMutedContent",
    controls: [
      {
        id: "muted-content-count",
        labelKey: "settings.items.mutedContentCount",
        type: "static",
        value: "12",
      },
      {
        id: "mute-media-previews",
        labelKey: "settings.items.muteMediaPreviews",
        type: "toggle",
        defaultValue: false,
      },
    ],
  },
  "manage-muted-accounts": {
    id: "manage-muted-accounts",
    titleKey: "settings.items.manageMutedAccounts",
    controls: [
      {
        id: "muted-accounts-count",
        labelKey: "settings.items.mutedAccountsCount",
        type: "static",
        value: "8",
      },
      {
        id: "mute-unknown-accounts",
        labelKey: "settings.items.muteUnknownAccounts",
        type: "toggle",
        defaultValue: false,
      },
    ],
  },
  "manage-muted-forums": {
    id: "manage-muted-forums",
    titleKey: "settings.items.manageMutedForums",
    controls: [
      {
        id: "muted-forums-count",
        labelKey: "settings.items.mutedForumsCount",
        type: "static",
        value: "5",
      },
      {
        id: "mute-new-forums-by-default",
        labelKey: "settings.items.muteNewForumsByDefault",
        type: "toggle",
        defaultValue: false,
      },
    ],
  },
  "manage-blocked-accounts": {
    id: "manage-blocked-accounts",
    titleKey: "settings.items.manageBlockedAccounts",
    controls: [
      {
        id: "blocked-accounts-count",
        labelKey: "settings.items.blockedAccountsCount",
        type: "static",
        value: "4",
      },
      {
        id: "block-new-mentions",
        labelKey: "settings.items.blockNewMentions",
        type: "toggle",
        defaultValue: true,
      },
    ],
  },
  "manage-blocked-forums": {
    id: "manage-blocked-forums",
    titleKey: "settings.items.manageBlockedForums",
    controls: [
      {
        id: "blocked-forums-count",
        labelKey: "settings.items.blockedForumsCount",
        type: "static",
        value: "3",
      },
      {
        id: "hide-blocked-forum-search",
        labelKey: "settings.items.hideBlockedForumSearch",
        type: "toggle",
        defaultValue: true,
      },
    ],
  },
  "manage-blocked-words": {
    id: "manage-blocked-words",
    titleKey: "settings.items.manageBlockedWords",
    controls: [
      {
        id: "blocked-words-count",
        labelKey: "settings.items.blockedWordsCount",
        type: "static",
        value: "17",
      },
      {
        id: "word-block-mode",
        labelKey: "settings.items.wordBlockMode",
        type: "select",
        defaultValue: "exact",
        options: [
          { id: "exact", labelKey: "settings.options.exact" },
          { id: "contains", labelKey: "settings.options.contains" },
        ],
      },
    ],
  },
  "translation-preferences": {
    id: "translation-preferences",
    titleKey: "settings.items.translationPreferences",
    controls: [
      {
        id: "auto-translate",
        labelKey: "settings.items.autoTranslate",
        type: "toggle",
        defaultValue: true,
      },
      {
        id: "preferred-language",
        labelKey: "settings.items.preferredLanguage",
        type: "select",
        defaultValue: "es",
        options: [
          { id: "es", labelKey: "settings.options.es" },
          { id: "en", labelKey: "settings.options.en" },
          { id: "fr", labelKey: "settings.options.fr" },
        ],
      },
    ],
  },
};

/**
 * Trend rail data for Settings, hydrated from Explore repository data.
 *
 * @type {Array<Object>}
 */
export const SETTINGS_TRENDS = getExploreParaTiTopTrends();

/**
 * Featured profile rail data for Settings.
 *
 * @type {Array<Object>}
 */
export const SETTINGS_FEATURED_SOURCES = LISTS_FEATURED_SOURCES;
