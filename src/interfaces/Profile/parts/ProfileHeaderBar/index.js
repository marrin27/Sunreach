/**
 * ProfileHeaderBar part boundary:
 * - `ProfileHeaderBar.jsx`: sticky top bar (back button, title/handle, search).
 * - `ProfileHeaderBar.module.css`: local bar styles.
 *
 * Shared by `ProfileHeader` and `ProfileUnavailableState` so both render the
 * exact same top bar regardless of whether profile data finished loading.
 */
export { default } from "./ProfileHeaderBar";