/**
 * @file Helper de navegación de aplicación: buildReturnTo.
 */
export default function buildReturnTo(location) {
  if (!location) return "/home";
  return `${location.pathname}${location.search ?? ""}`;
}
