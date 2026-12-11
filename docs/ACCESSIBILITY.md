# ♿ Accessibility

## Overview

Accessibility is a fundamental quality attribute of SunReach rather than an optional enhancement.

The goal of the project is to provide an inclusive experience for as many users as possible, regardless of their abilities, devices or preferred interaction methods.

Accessibility is treated as a cross-cutting concern and should be considered during the design and implementation of every feature, reusable component and user interface.

SunReach aims to conform to **WCAG 2.2 Level AA** wherever reasonably applicable. Developers should use the most recent W3C recommendations when implementing or modifying user interfaces.

---

## Guiding Principles

SunReach follows the four accessibility principles defined by WCAG.

## Perceivable

Information and user interface components must be presented in ways users can perceive.

Examples include:

- Alternative text for images.
- Captions for videos.
- Sufficient color contrast.
- Readable typography.
- Accessible notifications.

---

## Operable

All functionality should be available without requiring a mouse.

Examples include:

- Full keyboard navigation.
- Visible focus indicators.
- Skip links.
- Accessible dialogs.
- Keyboard-accessible media controls.

---

## Understandable

Interfaces should remain predictable and consistent.

Examples include:

- Clear navigation.
- Consistent layouts.
- Accessible error messages.
- Descriptive labels.
- Predictable interactions.

---

## Robust

The application should remain compatible with assistive technologies.

Examples include:

- Semantic HTML.
- Appropriate ARIA usage.
- Screen reader compatibility.
- Responsive layouts.
- Future-proof component design.

---

## Accessibility Features

## Post and Timeline Semantics

Individual news and opinion content is referred to as a **post** in component
labels and accessible names. A **post timeline** is the ordered timeline that contains
those posts. Keep post detail, reply, reaction, media, and composer labels
post-specific; keep timeline density and timeline controls timeline-specific.

## Accessibility Preferences

Users can customize their experience through the Accessibility section in Settings.

Current preferences include:

- High contrast mode
- Adjustable text size
- Reduced motion
- Timeline density
- Reading mode
- Media autoplay
- Text-to-speech (future)
- Automatic image descriptions (future)

Accessibility preferences should:

- persist across sessions;
- apply globally;
- affect all compatible components.

---

## Keyboard Navigation

The entire application should be usable using only a keyboard.

This includes:

- navigation sidebar;
- post timelines;
- comments;
- dialogs;
- menus;
- media viewer;
- forms;
- settings;
- notifications.

No feature should require a pointing device.

---

## Focus Management

Because SunReach is a React Single-Page Application, focus management is particularly important.

Navigation between routes should:

- move focus to the primary content;
- preserve logical navigation order;
- restore focus after closing dialogs;
- avoid keyboard traps.

Every interactive component should expose a visible focus state.

---

## Screen Reader Support

Components should use semantic HTML whenever possible.

ARIA should only be used when semantic HTML alone is insufficient.

Developers should provide:

- accessible names;
- landmarks;
- headings;
- labels;
- live regions where appropriate.

Avoid redundant or misleading ARIA attributes.

Icon-only controls get their accessible name through the shared
`VisuallyHidden` component (`components/a11y/VisuallyHidden`), never through
ad-hoc classes. Features that are still waiting for a backend endpoint announce
that through `PendingFeatureNotice` (`components/feedback/PendingFeatureNotice`), which renders `role="note"` with a visible
message instead of silently disabling the control.

Clickable `@handle` mentions (`components/texts/MentionText`) are real
`<button>` elements with an accessible name ("Open profile of ..."), so they can
be reached and activated from the keyboard; they never rely on color alone to be
recognized as interactive.

---

## Visual Accessibility

Interfaces should remain readable under different visual conditions.

Considerations include:

- contrast ratios;
- typography;
- spacing;
- icon clarity;
- target size;
- zoom support.

The visual language should remain consistent with the rest of the application.

---

## Multimedia Accessibility

Whenever applicable, multimedia content should include:

- alternative text;
- captions;
- keyboard controls;
- accessible playback;
- autoplay controls.

Future AI-assisted descriptions should always remain editable by users.

---

## Motion and Animations

Animations should enhance the experience without reducing usability.

The application respects users who prefer reduced motion.

Animations must never:

- hide information;
- delay interaction;
- create accessibility barriers.

---

## Forms

Forms should provide:

- explicit labels;
- accessible validation;
- descriptive error messages;
- clear required-field indicators;
- keyboard accessibility.

Validation should never rely solely on color.

---

## Responsive Accessibility

Accessibility should remain consistent regardless of:

- screen size;
- orientation;
- device;
- input method.

Touch interfaces should provide sufficiently large interactive targets.

---

## Development Guidelines

When implementing new features developers should:

- use semantic HTML first;
- avoid unnecessary ARIA;
- ensure keyboard accessibility;
- preserve focus order;
- support reduced motion;
- avoid color-only communication;
- provide meaningful alternative text;
- maintain sufficient contrast;
- test with keyboard navigation;
- verify screen reader compatibility where practical.

Accessibility should be considered from the beginning of development rather than added afterwards.

---

## Reusable Accessibility Patterns

Reusable components should expose accessibility by default.

Examples include:

- Modal
- Dropdown
- Tooltip
- Popover
- Button
- IconButton
- FormField
- Dialog
- PostCard
- MediaViewer
- VisuallyHidden
- PendingFeatureNotice

Shared accessibility behaviour should be implemented once and reused throughout the application.

---

## Testing Accessibility

Accessibility testing should become part of normal development.

Recommended checks include:

- keyboard-only navigation;
- focus visibility;
- screen reader compatibility;
- reduced motion;
- responsive behaviour;
- automated accessibility auditing;
- manual testing of interactive workflows.

Accessibility should be reviewed before merging significant UI changes.

---

## Future Improvements

Potential future improvements include:

- AI-generated image descriptions.
- Automatic caption generation.
- Enhanced text-to-speech.
- Accessibility profiles.
- Additional personalization options.

---

## References

- WCAG 2.2
- WAI-ARIA Authoring Practices
- MDN Accessibility documentation
