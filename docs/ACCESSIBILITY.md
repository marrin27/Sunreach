# Accessibility

Accessibility is a core requirement of PROJECT_NAME.

The application should be usable by as many people as possible, including users who rely on keyboard navigation, screen readers, high contrast settings, reduced motion preferences or other assistive technologies.

---

## Goals

The application should aim to provide:

- Keyboard-accessible navigation
- Visible focus indicators
- Good color contrast
- Semantic HTML
- Accessible forms
- Clear labels
- Alternative text for meaningful images
- Reduced motion support
- Responsive layout
- Clear content hierarchy

---

## Keyboard Navigation

Users should be able to navigate the application using only the keyboard.

Important keys:

```txt
Tab
Shift + Tab
Enter
Space
Escape
Arrow keys when appropriate
```

Interactive elements should be reachable and usable.

Examples:

- Buttons
- Links
- Menus
- Dialogs
- Form inputs
- Dropdowns
- Tabs
- Settings controls

---

## Focus States

Visible focus states must not be removed.

Avoid:

```css
outline: none;
```

Unless a clear replacement is provided.

Good focus states help keyboard users understand where they are on the page.

---

## Semantic HTML

Use semantic HTML whenever possible.

Recommended:

```html
<header>
<nav>
<main>
<section>
<article>
<footer>
<button>
```

Avoid using non-semantic elements for interactive controls.

Not recommended:

```html
<div onclick="...">Click</div>
```

Recommended:

```html
<button type="button">Click</button>
```

---

## Images and Media

Meaningful images should include useful alternative text.

Example:

```html
<img src="/example.jpg" alt="Reporter standing in front of a city hall building" />
```

Decorative images should use empty alt text.

Example:

```html
<img src="/decorative-line.svg" alt="" />
```

Videos should provide captions or transcripts when possible.

---

## Color Contrast

Text should have enough contrast against its background.

Do not rely only on color to communicate meaning.

Not recommended:

```txt
Red means error, green means success, with no text or icon.
```

Recommended:

```txt
Error: The post could not be saved.
Success: Your settings were updated.
```

---

## Reduced Motion

Animations should respect reduced motion preferences.

When possible, use:

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms;
    animation-iteration-count: 1;
    scroll-behavior: auto;
    transition-duration: 0.01ms;
  }
}
```

Avoid forcing heavy animations on all users.

---

## Forms

Forms should include:

- Visible labels
- Clear validation messages
- Keyboard-friendly controls
- Helpful error messages
- Proper input types

Recommended:

```html
<label for="display-name">Display name</label>
<input id="display-name" name="displayName" type="text" />
```

---

## ARIA

ARIA should be used only when necessary.

Prefer semantic HTML first.

Use ARIA when native HTML is not enough.

Bad ARIA can make accessibility worse, so keep it simple and accurate.

---

## Settings and Accessibility Options

The application may include accessibility settings such as:

- Reduced motion
- Larger text
- High contrast mode
- Theme preferences
- Content density
- Autoplay control for media
- Captions preference for video content

These settings should be easy to find and understand.

---

## Testing Checklist

Before merging UI changes, check:

```txt
[ ] Can the feature be used with a keyboard?
[ ] Is the focus visible?
[ ] Are buttons and links correctly marked up?
[ ] Do images have appropriate alt text?
[ ] Is the color contrast acceptable?
[ ] Are forms properly labeled?
[ ] Are error messages understandable?
[ ] Does the layout work on mobile?
[ ] Does the feature respect reduced motion when relevant?
[ ] Is the heading structure logical?
```

---

## Contributor Guidelines

When contributing:

- Use semantic HTML.
- Do not remove focus outlines without replacement.
- Add labels to form controls.
- Test keyboard navigation.
- Avoid inaccessible custom controls.
- Keep text readable.
- Document accessibility-related changes in pull requests.
