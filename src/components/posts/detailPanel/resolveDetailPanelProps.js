/**
 * Resolution of the post detail panel's effective props.
 *
 * The panel used to resolve nine values inline, each as
 * `panelProps.X ?? propX ?? defaultX`, then merge `contentComponentProps` a
 * third time with a spread. Three levels of precedence, two different merge
 * strategies, and the rules living in the consumer instead of the producer.
 *
 * That shape is what let the same option be resolved inconsistently depending
 * on which branch read it. Here the precedence is declared once, in one table,
 * and applies uniformly:
 *
 * 1. adapter `panelProps` — the entity type's opinion about itself,
 * 2. explicit panel props — the caller overriding that opinion,
 * 3. built-in defaults.
 *
 * `contentComponentProps` is the one nested object. Its levels are merged rather
 * than replaced, because callers add `mediaViewerProps` while the adapter adds
 * `showActions`; replacing would silently drop one of them. Scalars still follow
 * the first-wins table.
 */

/**
 * Scalar panel options and how to resolve each one.
 *
 * `key` is the adapter panel-prop name, `prop` is the destructured panel prop,
 * and `fallback` is either a static value or a function of `t`.
 *
 * @type {Array<{key: string, prop: string, fallback: unknown}>}
 */
const SCALAR_PANEL_OPTIONS = [
  { key: "title", prop: "title", fallback: (t) => t("explore.newsTitle", {}, "Noticia") },
  {
    key: "backButtonAriaLabel",
    prop: "backButtonAriaLabel",
    fallback: (t) => t("aria.backButton", {}, "Back to previous view"),
  },
  { key: "allowContribution", prop: "allowContribution", fallback: true },
  { key: "showReputation", prop: "showReputation", fallback: true },
  { key: "hideConversation", prop: "hideConversation", fallback: false },
  { key: "showPageLabel", prop: "showPageLabel", fallback: true },
  { key: "entityType", prop: "entityType", fallback: "news" },
];

const OBJECT_PANEL_OPTIONS = [
  "commentComposerExtras",
  "replyModalProps",
  "renderAfterNews",
  "secondaryMeta",
];

/**
 * Resolves the effective panel props from adapter defaults, caller props, and
 * built-in fallbacks.
 *
 * @param {object} params
 * @param {object|null} [params.panelProps] Adapter panel props, if any.
 * @param {string|null} [params.configType] Adapter `type`, which outranks the
 * panel props for `entityType` so a typed adapter cannot be mislabelled.
 * @param {object} params.props Panel props as passed by the caller.
 * @param {Function} params.t Translation function.
 * @returns {object} Fully resolved panel props.
 */
export function resolveDetailPanelProps({ panelProps, configType, props, t }) {
  const resolved = {};

  SCALAR_PANEL_OPTIONS.forEach(({ key, prop, fallback }) => {
    resolved[key] =
      panelProps?.[key] ??
      props[prop] ??
      (typeof fallback === "function" ? fallback(t) : fallback);
  });

  resolved.entityType = configType ?? resolved.entityType;

  OBJECT_PANEL_OPTIONS.forEach((key) => {
    resolved[key] = panelProps?.[key] ?? props[key] ?? null;
  });

  // Merged, not replaced: see the note at the top of this module.
  resolved.contentComponentProps = {
    ...(props.contentComponentProps ?? {}),
    ...(panelProps?.contentComponentProps ?? {}),
  };

  return resolved;
}

export default resolveDetailPanelProps;
