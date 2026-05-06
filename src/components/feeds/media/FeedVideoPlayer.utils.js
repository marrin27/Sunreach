/**
 * Formats a video time value as `minutes:seconds`.
 *
 * Invalid or negative values are clamped to `0:00` so media controls can render
 * safely while metadata is loading.
 *
 * @param {number} timeInSeconds - Video time in seconds.
 * @returns {string} Formatted playback time.
 */
export function formatVideoTime(timeInSeconds) {
  if (!Number.isFinite(timeInSeconds)) return "0:00";

  const totalSeconds = Math.max(0, Math.floor(timeInSeconds));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const paddedSeconds = seconds < 10 ? `0${seconds}` : seconds;

  return `${minutes}:${paddedSeconds}`;
}
