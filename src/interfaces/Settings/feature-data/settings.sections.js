import { getCurrentUser } from "@/features/user/repositories/currentUser";
import { isMockApiMode } from "@/api/httpClient";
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
    { id: "display-name", labelKey: "settings.items.displayName", type: "static", get value() { return getCurrentUser()?.displayName ?? ""; } },
    { id: "username", labelKey: "settings.items.username", type: "static", get value() { return getCurrentUser()?.handle ?? ""; } },
    { id: "email-address", labelKey: "settings.items.emailAddress", type: "static", get value() { return getCurrentUser()?.email ?? ""; } },
    {
      id: "account-type",
      labelKey: "settings.items.accountType",
      type: "select",
      defaultValue: "newsroom",
      options: [
        { id: "personal", labelKey: "settings.options.personalAccount" },
        { id: "source", labelKey: "settings.options.sourceAccount" },
        { id: "newsroom", labelKey: "settings.options.newsroomAccount" },
        { id: "organization", labelKey: "settings.options.organizationAccount" },
      ],
    },
    { id: "edit-profile", labelKey: "settings.items.editProfile", type: "drilldown", defaultValue: null },
    { id: "account-data", labelKey: "settings.items.accountData", type: "drilldown", defaultValue: null },
  ],
  privacy: [
    { id: "private-profile", labelKey: "settings.items.privateProfile", type: "toggle", defaultValue: false },
    { id: "activity-status", labelKey: "settings.items.activityStatus", type: "toggle", defaultValue: true },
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
    {
      id: "reply-permissions",
      labelKey: "settings.items.replyPermissions",
      type: "select",
      defaultValue: "followers",
      options: [
        { id: "everyone", labelKey: "settings.options.everyone" },
        { id: "followers", labelKey: "settings.options.followers" },
        { id: "nobody", labelKey: "settings.options.nobody" },
      ],
    },
    {
      id: "profile-discovery",
      labelKey: "settings.items.profileDiscovery",
      type: "select",
      defaultValue: "followers",
      options: [
        { id: "everyone", labelKey: "settings.options.everyone" },
        { id: "followers", labelKey: "settings.options.followers" },
        { id: "nobody", labelKey: "settings.options.nobody" },
      ],
    },
    { id: "two-factor-auth", labelKey: "settings.items.twoFactorAuth", type: "toggle", defaultValue: true },
    { id: "login-alerts", labelKey: "settings.items.loginAlerts", type: "toggle", defaultValue: true },
    { id: "session-management", labelKey: "settings.items.sessionManagement", type: "drilldown", defaultValue: null },
  ],
  notifications: [
    {
      id: "mentions-notifications",
      labelKey: "settings.items.mentionsNotifications",
      type: "toggle",
      defaultValue: true,
    },
    {
      id: "subscriptions-notifications",
      labelKey: "settings.items.subscriptionsNotifications",
      type: "toggle",
      defaultValue: true,
    },
    {
      id: "replies-notifications",
      labelKey: "settings.items.repliesNotifications",
      type: "toggle",
      defaultValue: true,
    },
    {
      id: "forums-notifications",
      labelKey: "settings.items.forumsNotifications",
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
    {
      id: "notification-delivery",
      labelKey: "settings.items.notificationDelivery",
      type: "select",
      defaultValue: "in-app",
      options: [
        { id: "in-app", labelKey: "settings.options.inAppOnly" },
        { id: "email", labelKey: "settings.options.emailOnly" },
        { id: "both", labelKey: "settings.options.inAppAndEmail" },
      ],
    },
    {
      id: "notification-bundling",
      labelKey: "settings.items.notificationBundling",
      type: "select",
      defaultValue: "smart",
      options: [
        { id: "instant", labelKey: "settings.options.instant" },
        { id: "smart", labelKey: "settings.options.smartBundling" },
        { id: "digest", labelKey: "settings.options.digestOnly" },
      ],
    },
    { id: "notification-preview-text", labelKey: "settings.items.notificationPreviewText", type: "toggle", defaultValue: true },
    { id: "quiet-hours", labelKey: "settings.items.quietHours", type: "drilldown", defaultValue: null },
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
      id: "reported-content-preference",
      labelKey: "settings.items.reportedContentPreference",
      type: "select",
      defaultValue: "warn",
      options: [
        { id: "warn", labelKey: "settings.options.warn" },
        { id: "hide", labelKey: "settings.options.hide" },
        { id: "show", labelKey: "settings.options.show" },
      ],
    },
    {
      id: "forum-moderation-visibility",
      labelKey: "settings.items.forumModerationVisibility",
      type: "select",
      defaultValue: "forum-only",
      options: [
        { id: "everywhere", labelKey: "settings.options.everywhere" },
        { id: "forum-only", labelKey: "settings.options.forumOnly" },
        { id: "hide", labelKey: "settings.options.hide" },
      ],
    },
    {
      id: "blocked-accounts-scope",
      labelKey: "settings.items.blockedAccountsScope",
      type: "select",
      defaultValue: "interactions",
      options: [
        { id: "interactions", labelKey: "settings.options.blockInteractions" },
        { id: "content", labelKey: "settings.options.blockContent" },
        { id: "all", labelKey: "settings.options.blockAll" },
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
    {
      id: "report-preferences",
      labelKey: "settings.items.reportPreferences",
      type: "drilldown",
      defaultValue: null,
    },
  ],
  content: [
    { id: "autoplay-video", labelKey: "settings.items.autoplayVideo", type: "toggle", defaultValue: false },
    { id: "sensitive-media", labelKey: "settings.items.sensitiveMedia", type: "toggle", defaultValue: false },
    { id: "show-media-previews", labelKey: "settings.items.showMediaPreviews", type: "toggle", defaultValue: true },
    { id: "show-link-previews", labelKey: "settings.items.showLinkPreviews", type: "toggle", defaultValue: true },
    {
      id: "media-quality",
      labelKey: "settings.items.mediaQuality",
      type: "select",
      defaultValue: "balanced",
      options: [
        { id: "data-saver", labelKey: "settings.options.dataSaver" },
        { id: "balanced", labelKey: "settings.options.balanced" },
        { id: "high", labelKey: "settings.options.highQuality" },
      ],
    },
    {
      id: "feed-density",
      labelKey: "settings.items.feedDensity",
      type: "select",
      defaultValue: "standard",
      options: [
        { id: "compact", labelKey: "settings.options.compact" },
        { id: "standard", labelKey: "settings.options.standard" },
        { id: "expanded", labelKey: "settings.options.expanded" },
      ],
    },
    {
      id: "default-feed-content",
      labelKey: "settings.items.defaultFeedContent",
      type: "select",
      defaultValue: "all",
      options: [
        { id: "all", labelKey: "settings.options.allContent" },
        { id: "news", labelKey: "settings.options.newsOnly" },
        { id: "opinions", labelKey: "settings.options.opinionsOnly" },
      ],
    },
    { id: "composer-defaults", labelKey: "settings.items.composerDefaults", type: "drilldown", defaultValue: null },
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
    {
      id: "accent-color",
      labelKey: "settings.items.accentColor",
      type: "buttonGroup",
      defaultValue: "blue",
      options: [
        { id: "blue", labelKey: "settings.options.accentBlue", icon: "fa-solid fa-circle" },
        { id: "green", labelKey: "settings.options.accentGreen", icon: "fa-solid fa-circle" },
        { id: "red", labelKey: "settings.options.accentRed", icon: "fa-solid fa-circle" },
      ],
    },
    {
      id: "navigation-labels",
      labelKey: "settings.items.navigationLabels",
      type: "select",
      defaultValue: "auto",
      options: [
        { id: "auto", labelKey: "settings.options.auto" },
        { id: "always", labelKey: "settings.options.always" },
        { id: "icons", labelKey: "settings.options.iconsOnly" },
      ],
    },
    {
      id: "panel-density",
      labelKey: "settings.items.panelDensity",
      type: "select",
      defaultValue: "comfortable",
      options: [
        { id: "compact", labelKey: "settings.options.compact" },
        { id: "comfortable", labelKey: "settings.options.comfortable" },
        { id: "spacious", labelKey: "settings.options.spacious" },
      ],
    },
    { id: "sticky-sidebars", labelKey: "settings.items.stickySidebars", type: "toggle", defaultValue: true },
  ],
  accessibility: [
    { id: "reduce-motion", labelKey: "settings.items.reduceMotion", type: "toggle", defaultValue: false },
    { id: "high-contrast", labelKey: "settings.items.highContrast", type: "toggle", defaultValue: false },
    { id: "underline-links", labelKey: "settings.items.underlineLinks", type: "toggle", defaultValue: false },
    { id: "focus-outline", labelKey: "settings.items.focusOutline", type: "toggle", defaultValue: true },
    { id: "pause-animated-media", labelKey: "settings.items.pauseAnimatedMedia", type: "toggle", defaultValue: false },
    {
      id: "media-alt-display",
      labelKey: "settings.items.mediaAltDisplay",
      type: "select",
      defaultValue: "on-demand",
      options: [
        { id: "hidden", labelKey: "settings.options.hidden" },
        { id: "on-demand", labelKey: "settings.options.onDemand" },
        { id: "always", labelKey: "settings.options.always" },
      ],
    },
    {
      id: "keyboard-shortcuts",
      labelKey: "settings.items.keyboardShortcuts",
      type: "select",
      defaultValue: "standard",
      options: [
        { id: "off", labelKey: "settings.options.off" },
        { id: "standard", labelKey: "settings.options.standard" },
        { id: "extended", labelKey: "settings.options.extended" },
      ],
    },
    {
      id: "reading-assists",
      labelKey: "settings.items.readingAssists",
      type: "drilldown",
      defaultValue: null,
    },
  ],
  languages: [
    {
      id: "interface-language",
      labelKey: "settings.items.interfaceLanguage",
      type: "select",
      defaultValue: "en",
      options: [
        { id: "es", labelKey: "settings.options.es" },
        { id: "en", labelKey: "settings.options.en" },
        { id: "fr", labelKey: "settings.options.fr" },
      ],
    },
    {
      id: "content-language",
      labelKey: "settings.items.contentLanguage",
      type: "select",
      defaultValue: "all",
      options: [
        { id: "all", labelKey: "settings.options.allLanguages" },
        { id: "es", labelKey: "settings.options.es" },
        { id: "en", labelKey: "settings.options.en" },
        { id: "fr", labelKey: "settings.options.fr" },
      ],
    },
    {
      id: "translation-display",
      labelKey: "settings.items.translationDisplay",
      type: "select",
      defaultValue: "inline",
      options: [
        { id: "inline", labelKey: "settings.options.inlineTranslation" },
        { id: "original-first", labelKey: "settings.options.originalFirst" },
        { id: "translated-first", labelKey: "settings.options.translatedFirst" },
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
    { id: "help-guides", labelKey: "settings.items.helpGuides", type: "drilldown", defaultValue: null },
    { id: "support-inbox", labelKey: "settings.items.supportInbox", type: "drilldown", defaultValue: null },
    { id: "report-a-problem", labelKey: "settings.items.reportAProblem", type: "drilldown", defaultValue: null },
    { id: "status-center", labelKey: "settings.items.statusCenter", type: "static", valueKey: "settings.values.availableAction" },
  ],
  about: [
    {
      id: "app-version",
      labelKey: "settings.items.appVersion",
      type: "static",
      value: "Sunreach · v1.0.0"    
    },
    {
      id: "build-channel",
      labelKey: "settings.items.buildChannel",
      type: "static",
      valueKey: "settings.values.previewBuild",
    },
    {
      id: "data-source",
      labelKey: "settings.items.dataSource",
      type: "static",
      get valueKey() {
        return isMockApiMode()
          ? "settings.values.simulatedBackend"
          : "settings.values.liveBackend";
      },
    },
    { id: "release-notes", labelKey: "settings.items.releaseNotes", type: "drilldown", defaultValue: null },
    { id: "legal-info", labelKey: "settings.items.legalInfo", type: "drilldown", defaultValue: null },
    { id: "credits", labelKey: "settings.items.credits", type: "drilldown", defaultValue: null },
  ],
};
