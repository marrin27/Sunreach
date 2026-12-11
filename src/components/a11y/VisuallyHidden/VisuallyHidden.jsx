import { forwardRef } from "react";

/**
 * Visually hidden text that stays available to assistive technology.
 *
 * Uses inline styles on purpose: the app has no global `.sr-only` utility, so a
 * class-based approach leaves the text visible next to icon-only buttons.
 *
 * @param {Object} props
 * @param {import("react").ReactNode} props.children Text read by screen readers.
 * @returns {import("react").ReactElement} Hidden text element.
 */
const HIDDEN_STYLE = {
  position: "absolute",
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
};

const VisuallyHidden = forwardRef(function VisuallyHidden({ children }, ref) {
  return (
    <span ref={ref} style={HIDDEN_STYLE}>
      {children}
    </span>
  );
});

export default VisuallyHidden;
