export function buildSecondaryMenuItems({
  contentLabel = "contenido",
  authorLabel = "usuario",
  onClose,
} = {}) {
  const safeClose = typeof onClose === "function" ? onClose : () => {};

  return [
    {
      id: "mute-content",
      icon: "fa-solid fa-bell-slash",
      label: `Silenciar ${contentLabel}`,
      onClick: safeClose,
    },
    {
      id: "hide-content",
      icon: "fa-solid fa-eye-slash",
      label: `No mostrar más esta ${contentLabel}`,
      onClick: safeClose,
    },
    { id: "divider-network", type: "divider" },
    {
      id: "subscribe-author",
      icon: "fa-solid fa-user-plus",
      label: `Suscribirse a ${authorLabel}`,
      onClick: safeClose,
    },
    {
      id: "view-contributions",
      icon: "fa-solid fa-layer-group",
      label: "Ver aportaciones",
      onClick: safeClose,
    },
    {
      id: "mute-author",
      icon: "fa-solid fa-user-slash",
      label: "Silenciar usuario",
      onClick: safeClose,
    },
    {
      id: "translate",
      icon: "fa-solid fa-language",
      label: "Traducir",
      onClick: safeClose,
    },
    {
      id: "search-similar",
      icon: "fa-solid fa-magnifying-glass",
      label: "Buscar noticias similares",
      onClick: safeClose,
    },
  ];
}

