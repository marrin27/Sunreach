export default function parseReturnTo(value) {
  if (typeof value !== "string") return "/home";
  return value.startsWith("/") ? value : "/home";
}
