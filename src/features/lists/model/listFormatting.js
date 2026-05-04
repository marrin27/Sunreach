export function getListDisplayName(list, t) {
  if (!list) return "";
  if (list.id === "ver-mas-tarde") {
    return t("lists.readLaterName", {}, "Ver mas tarde");
  }
  return list.name ?? "";
}
