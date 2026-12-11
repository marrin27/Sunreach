/**
 * Inline notice that tells the user a feature still has no backend endpoint.
 *
 * Features without a backend endpoint stay visible and usable in the UI; this
 * notice makes the limitation explicit instead of silently disabling them.
 * Uses inline styles and existing CSS variables so it works anywhere.
 *
 * @param {Object} props
 * @param {string} props.message Localized notice text.
 * @param {import("react").CSSProperties} [props.style] Optional style overrides.
 * @returns {import("react").ReactElement|null} Notice element, or null when empty.
 */
const NOTICE_STYLE = {
  display: "flex",
  alignItems: "center",
  gap: 8,
  margin: "6px 0",
  padding: "6px 10px",
  borderRadius: 8,
  border: "1px dashed var(--border-color)",
  fontSize: "0.85rem",
  lineHeight: 1.3,
  color: "var(--secondary-color)",
};

export default function PendingFeatureNotice({ message, style }) {
  if (!message) {
    return null;
  }

  return (
    <div role="note" style={style ? { ...NOTICE_STYLE, ...style } : NOTICE_STYLE}>
      <i className="fa-solid fa-circle-info" aria-hidden="true"></i>
      <span>{message}</span>
    </div>
  );
}
