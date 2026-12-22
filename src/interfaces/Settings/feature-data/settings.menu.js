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
