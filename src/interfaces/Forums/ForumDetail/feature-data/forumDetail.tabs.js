/**
 * Stable tab descriptors for the forum detail page.
 *
 * The ids are used in local state and route synchronization; labels are
 * resolved by the view through i18n.
 */
export const FORUM_DETAIL_TABS = [
  { id: "opinions", labelKey: "forums.detailTabs.opinions", fallbackLabel: "Opiniones" },
  { id: "news", labelKey: "forums.detailTabs.news", fallbackLabel: "Noticias" },
  { id: "communications", labelKey: "forums.detailTabs.communications", fallbackLabel: "Comunicaciones" },
  { id: "members", labelKey: "forums.detailTabs.members", fallbackLabel: "Miembros" },
];
