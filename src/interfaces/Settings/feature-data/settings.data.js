import { getExploreParaTiTopTrends } from "../../../features/explore/repositories/exploreRepository";
import { LISTS_FEATURED_SOURCES } from "../../../features/lists/repositories/listRepository";
import { CURRENT_USER } from "../../../repositories/profile/currentUser";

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
    { id: "display-name", labelKey: "settings.items.displayName", type: "static", value: CURRENT_USER.displayName },
    { id: "username", labelKey: "settings.items.username", type: "static", value: CURRENT_USER.handle },
    { id: "email-address", labelKey: "settings.items.emailAddress", type: "static", value: CURRENT_USER.email },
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
      defaultValue: "es",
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
      value: "Noticias 24/7 · v1.0.0",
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
      valueKey: "settings.values.simulatedBackend",
    },
    { id: "release-notes", labelKey: "settings.items.releaseNotes", type: "drilldown", defaultValue: null },
    { id: "legal-info", labelKey: "settings.items.legalInfo", type: "drilldown", defaultValue: null },
    { id: "credits", labelKey: "settings.items.credits", type: "drilldown", defaultValue: null },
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
      {
        id: "mute-thread-replies",
        labelKey: "settings.items.muteThreadReplies",
        type: "toggle",
        defaultValue: true,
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
      {
        id: "mute-reposted-content",
        labelKey: "settings.items.muteRepostedContent",
        type: "toggle",
        defaultValue: true,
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
      {
        id: "mute-forum-recommendations",
        labelKey: "settings.items.muteForumRecommendations",
        type: "toggle",
        defaultValue: true,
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
      {
        id: "hide-blocked-account-replies",
        labelKey: "settings.items.hideBlockedAccountReplies",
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
      {
        id: "hide-blocked-forum-trends",
        labelKey: "settings.items.hideBlockedForumTrends",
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
      {
        id: "blocked-words-apply-to",
        labelKey: "settings.items.blockedWordsApplyTo",
        type: "select",
        defaultValue: "all",
        options: [
          { id: "news", labelKey: "settings.options.newsOnly" },
          { id: "comments", labelKey: "settings.options.commentsOnly" },
          { id: "all", labelKey: "settings.options.newsAndComments" },
        ],
      },
    ],
  },
  "report-preferences": {
    id: "report-preferences",
    titleKey: "settings.items.reportPreferences",
    controls: [
      {
        id: "report-duplicate-content",
        labelKey: "settings.items.reportDuplicateContent",
        type: "toggle",
        defaultValue: true,
      },
      {
        id: "report-forum-rule-breaks",
        labelKey: "settings.items.reportForumRuleBreaks",
        type: "toggle",
        defaultValue: true,
      },
      {
        id: "report-feedback",
        labelKey: "settings.items.reportFeedback",
        type: "select",
        defaultValue: "summary",
        options: [
          { id: "none", labelKey: "settings.options.off" },
          { id: "summary", labelKey: "settings.options.reportSummary" },
          { id: "all", labelKey: "settings.options.allNotifications" },
        ],
      },
    ],
  },
  "composer-defaults": {
    id: "composer-defaults",
    titleKey: "settings.items.composerDefaults",
    controls: [
      {
        id: "composer-default-mode",
        labelKey: "settings.items.composerDefaultMode",
        type: "select",
        defaultValue: "news",
        options: [
          { id: "news", labelKey: "settings.options.newsOnly" },
          { id: "opinion", labelKey: "settings.options.opinion" },
        ],
      },
      {
        id: "composer-opinion-format",
        labelKey: "settings.items.composerOpinionFormat",
        type: "select",
        defaultValue: "default",
        options: [
          { id: "default", labelKey: "settings.options.standard" },
          { id: "ama", labelKey: "settings.options.ama" },
          { id: "debate", labelKey: "settings.options.debate" },
          { id: "poll", labelKey: "settings.options.poll" },
        ],
      },
      {
        id: "composer-require-attachments",
        labelKey: "settings.items.composerRequireAttachments",
        type: "toggle",
        defaultValue: false,
      },
      {
        id: "composer-link-preview",
        labelKey: "settings.items.composerLinkPreview",
        type: "toggle",
        defaultValue: true,
      },
    ],
  },
  "reading-assists": {
    id: "reading-assists",
    titleKey: "settings.items.readingAssists",
    controls: [
      {
        id: "line-spacing",
        labelKey: "settings.items.lineSpacing",
        type: "select",
        defaultValue: "standard",
        options: [
          { id: "standard", labelKey: "settings.options.standard" },
          { id: "relaxed", labelKey: "settings.options.relaxed" },
          { id: "wide", labelKey: "settings.options.wide" },
        ],
      },
      {
        id: "paragraph-spacing",
        labelKey: "settings.items.paragraphSpacing",
        type: "select",
        defaultValue: "standard",
        options: [
          { id: "standard", labelKey: "settings.options.standard" },
          { id: "relaxed", labelKey: "settings.options.relaxed" },
          { id: "wide", labelKey: "settings.options.wide" },
        ],
      },
      {
        id: "simplify-action-labels",
        labelKey: "settings.items.simplifyActionLabels",
        type: "toggle",
        defaultValue: false,
      },
      {
        id: "confirm-before-opening-media",
        labelKey: "settings.items.confirmBeforeOpeningMedia",
        type: "toggle",
        defaultValue: false,
      },
    ],
  },
  "session-management": {
    id: "session-management",
    titleKey: "settings.items.sessionManagement",
    controls: [
      {
        id: "active-sessions-count",
        labelKey: "settings.items.activeSessionsCount",
        type: "static",
        value: "3",
      },
      {
        id: "trusted-devices-count",
        labelKey: "settings.items.trustedDevicesCount",
        type: "static",
        value: "2",
      },
      {
        id: "logout-other-sessions",
        labelKey: "settings.items.logoutOtherSessions",
        type: "static",
        valueKey: "settings.values.availableAction",
      },
    ],
  },
  "edit-profile": {
    id: "edit-profile",
    titleKey: "settings.items.editProfile",
    controls: [
      {
        id: "profile-picture",
        labelKey: "settings.items.profilePicture",
        type: "static",
        valueKey: CURRENT_USER.avatarUrl
          ? "settings.values.profilePictureConfigured"
          : "settings.values.profilePictureMissing",
      },
      {
        id: "profile-bio",
        labelKey: "settings.items.profileBio",
        type: "static",
        value: CURRENT_USER.bio,
      },
      {
        id: "joined-date",
        labelKey: "settings.items.joinedDate",
        type: "static",
        value: CURRENT_USER.joined,
      },
      {
        id: "profile-account-type",
        labelKey: "settings.items.accountType",
        type: "static",
        valueKey: "settings.options.newsroomAccount",
      },
      {
        id: "profile-website",
        labelKey: "settings.items.profileWebsite",
        type: "static",
        value: CURRENT_USER.website,
      },
    ],
  },
  "account-data": {
    id: "account-data",
    titleKey: "settings.items.accountData",
    controls: [
      {
        id: "account-archive",
        labelKey: "settings.items.accountArchive",
        type: "static",
        valueKey: "settings.values.availableAction",
      },
      {
        id: "own-news-export",
        labelKey: "settings.items.ownNewsExport",
        type: "static",
        value: String(CURRENT_USER.stats?.news ?? 0),
      },
      {
        id: "account-deactivation",
        labelKey: "settings.items.accountDeactivation",
        type: "static",
        valueKey: "settings.values.availableAction",
      },
    ],
  },
  "quiet-hours": {
    id: "quiet-hours",
    titleKey: "settings.items.quietHours",
    controls: [
      {
        id: "quiet-hours-enabled",
        labelKey: "settings.items.quietHoursEnabled",
        type: "toggle",
        defaultValue: false,
      },
      {
        id: "quiet-hours-window",
        labelKey: "settings.items.quietHoursWindow",
        type: "select",
        defaultValue: "night",
        options: [
          { id: "night", labelKey: "settings.options.quietNight" },
          { id: "work", labelKey: "settings.options.quietWork" },
          { id: "custom", labelKey: "settings.options.custom" },
        ],
      },
      {
        id: "quiet-hours-priority",
        labelKey: "settings.items.quietHoursPriority",
        type: "select",
        defaultValue: "mentions",
        options: [
          { id: "none", labelKey: "settings.options.nobody" },
          { id: "mentions", labelKey: "settings.options.mentionsOnly" },
          { id: "all", labelKey: "settings.options.allNotifications" },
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
      {
        id: "translate-feed-text",
        labelKey: "settings.items.translateFeedText",
        type: "toggle",
        defaultValue: true,
      },
      {
        id: "translate-comments",
        labelKey: "settings.items.translateComments",
        type: "toggle",
        defaultValue: true,
      },
      {
        id: "preserve-original-language",
        labelKey: "settings.items.preserveOriginalLanguage",
        type: "toggle",
        defaultValue: true,
      },
      {
        id: "translation-tone",
        labelKey: "settings.items.translationTone",
        type: "select",
        defaultValue: "neutral",
        options: [
          { id: "neutral", labelKey: "settings.options.neutral" },
          { id: "literal", labelKey: "settings.options.literal" },
          { id: "localized", labelKey: "settings.options.localized" },
        ],
      },
    ],
  },
  "help-guides": {
    id: "help-guides",
    titleKey: "settings.items.helpGuides",
    controls: [
      {
        id: "guide-publish-news",
        labelKey: "settings.items.guidePublishNews",
        type: "static",
        valueKey: "settings.values.availableAction",
      },
      {
        id: "guide-manage-lists",
        labelKey: "settings.items.guideManageLists",
        type: "static",
        valueKey: "settings.values.availableAction",
      },
      {
        id: "guide-forums",
        labelKey: "settings.items.guideForums",
        type: "static",
        valueKey: "settings.values.availableAction",
      },
      {
        id: "guide-notifications",
        labelKey: "settings.items.guideNotifications",
        type: "static",
        valueKey: "settings.values.availableAction",
      },
    ],
  },
  "support-inbox": {
    id: "support-inbox",
    titleKey: "settings.items.supportInbox",
    controls: [
      {
        id: "open-support-requests",
        labelKey: "settings.items.openSupportRequests",
        type: "static",
        value: "0",
      },
      {
        id: "last-support-reply",
        labelKey: "settings.items.lastSupportReply",
        type: "static",
        valueKey: "settings.values.noRecentActivity",
      },
      {
        id: "support-priority",
        labelKey: "settings.items.supportPriority",
        type: "select",
        defaultValue: "normal",
        options: [
          { id: "normal", labelKey: "settings.options.normal" },
          { id: "urgent", labelKey: "settings.options.urgent" },
        ],
      },
    ],
  },
  "report-a-problem": {
    id: "report-a-problem",
    titleKey: "settings.items.reportAProblem",
    controls: [
      {
        id: "problem-area",
        labelKey: "settings.items.problemArea",
        type: "select",
        defaultValue: "general",
        options: [
          { id: "general", labelKey: "settings.options.general" },
          { id: "feed", labelKey: "settings.options.feed" },
          { id: "media", labelKey: "settings.options.media" },
          { id: "forums", labelKey: "settings.options.forums" },
          { id: "account", labelKey: "settings.options.account" },
        ],
      },
      {
        id: "include-diagnostics",
        labelKey: "settings.items.includeDiagnostics",
        type: "toggle",
        defaultValue: true,
      },
      {
        id: "include-screenshot",
        labelKey: "settings.items.includeScreenshot",
        type: "toggle",
        defaultValue: false,
      },
    ],
  },
  "release-notes": {
    id: "release-notes",
    titleKey: "settings.items.releaseNotes",
    controls: [
      {
        id: "current-release",
        labelKey: "settings.items.currentRelease",
        type: "static",
        value: "v1.0.0",
      },
      {
        id: "release-focus",
        labelKey: "settings.items.releaseFocus",
        type: "static",
        valueKey: "settings.values.releaseFocusSettings",
      },
      {
        id: "release-status",
        labelKey: "settings.items.releaseStatus",
        type: "static",
        valueKey: "settings.values.previewBuild",
      },
    ],
  },
  "legal-info": {
    id: "legal-info",
    titleKey: "settings.items.legalInfo",
    controls: [
      {
        id: "terms-of-use",
        labelKey: "settings.items.termsOfUse",
        type: "static",
        valueKey: "settings.values.availableAction",
      },
      {
        id: "privacy-policy",
        labelKey: "settings.items.privacyPolicy",
        type: "static",
        valueKey: "settings.values.availableAction",
      },
      {
        id: "community-guidelines",
        labelKey: "settings.items.communityGuidelines",
        type: "static",
        valueKey: "settings.values.availableAction",
      },
    ],
  },
  credits: {
    id: "credits",
    titleKey: "settings.items.credits",
    controls: [
      {
        id: "product-name",
        labelKey: "settings.items.productName",
        type: "static",
        value: "Noticias 24/7",
      },
      {
        id: "image-sources",
        labelKey: "settings.items.imageSources",
        type: "static",
        valueKey: "settings.values.unsplashImages",
      },
      {
        id: "icon-system",
        labelKey: "settings.items.iconSystem",
        type: "static",
        valueKey: "settings.values.fontAwesomeIcons",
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
