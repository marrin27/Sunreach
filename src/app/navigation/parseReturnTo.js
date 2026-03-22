/**
 * @file Helper de navegación de aplicación: parseReturnTo.
 */
export default function parseReturnTo(value) {
  if (typeof value !== "string") return "/home";
  return value.startsWith("/") ? value : "/home";
}
