import { getExploreParaTiTopTrends } from "../../../shared/repositories/exploreRepository";
import { LISTS_FEATURED_SOURCES } from "../../../shared/repositories/listRepository";

export const SETTINGS_MENU = [
  { id: "account", labelKey: "settings.menu.account", icon: "fa-regular fa-user" },
  { id: "privacy", labelKey: "settings.menu.privacy", icon: "fa-solid fa-lock" },
  {
    id: "notifications",
    labelKey: "settings.menu.notifications",
    icon: "fa-regular fa-bell",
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
  content: [
    { id: "autoplay-video", labelKey: "settings.items.autoplayVideo", type: "toggle", defaultValue: false },
    { id: "sensitive-media", labelKey: "settings.items.sensitiveMedia", type: "toggle", defaultValue: false },
  ],
  appearance: [
    {
      id: "theme",
      labelKey: "settings.items.theme",
      type: "select",
      defaultValue: "system",
      options: [
        { id: "system", labelKey: "settings.options.system" },
        { id: "light", labelKey: "settings.options.light" },
        { id: "dark", labelKey: "settings.options.dark" },
      ],
    },
    {
      id: "font-size",
      labelKey: "settings.items.fontSize",
      type: "select",
      defaultValue: "medium",
      options: [
        { id: "small", labelKey: "settings.options.small" },
        { id: "medium", labelKey: "settings.options.medium" },
        { id: "large", labelKey: "settings.options.large" },
      ],
    },
    { id: "compact-mode", labelKey: "settings.items.compactMode", type: "toggle", defaultValue: false },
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

export const SETTINGS_DRILLDOWN = {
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

export const SETTINGS_TRENDS = getExploreParaTiTopTrends();
export const SETTINGS_FEATURED_SOURCES = LISTS_FEATURED_SOURCES;
