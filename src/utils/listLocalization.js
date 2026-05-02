export function getListDisplayName(list, t) {
  if (!list) return "";
  if (list.id === "ver-mas-tarde") {
    return t("lists.readLaterName", {}, "Ver más tarde");
  }
  return list.name ?? "";
}

