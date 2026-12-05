import { getCurrentUser } from "@/features/user/repositories/currentUser";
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
        get valueKey() {
          return getCurrentUser()?.avatarUrl
            ? "settings.values.profilePictureConfigured"
            : "settings.values.profilePictureMissing";
        },
      },
      {
        id: "profile-bio",
        labelKey: "settings.items.profileBio",
        type: "static",
        get value() {
          return getCurrentUser()?.bio ?? "";
        },
      },
      {
        id: "joined-date",
        labelKey: "settings.items.joinedDate",
        type: "static",
        get value() {
          return getCurrentUser()?.joined ?? "";
        },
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
        get value() {
          return getCurrentUser()?.website ?? "";
        },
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
        id: "own-posts-export",
        labelKey: "settings.items.ownPostsExport",
        type: "static",
        get value() {
          return String(getCurrentUser()?.stats?.posts ?? 0);
        },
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
        defaultValue: "en",
        options: [
          { id: "es", labelKey: "settings.options.es" },
          { id: "en", labelKey: "settings.options.en" },
          { id: "fr", labelKey: "settings.options.fr" },
        ],
      },
      {
        id: "translate-post-text",
        labelKey: "settings.items.translatePostText",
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
          { id: "post", labelKey: "settings.options.post" },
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
        value: "Sunreach",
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
