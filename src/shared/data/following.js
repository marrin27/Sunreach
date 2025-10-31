// Conjunto de perfiles seguidos por la redacción para reutilizarlo en
// múltiples interfaces sin duplicar definiciones ni perder consistencia.
export const FOLLOWING_PROFILES = [
  {
    id: "agencia-global",
    displayName: "Agencia Global",
    handle: "@agenciaglobal",
    initials: "AG",
    avatarColor: "#1d4ed8",
    followerCount: 125000,
    summary:
      "Centraliza verificaciones internacionales en coordinación con redacciones locales asociadas.",
    hasUnseenContent: true,
    notificationsEnabled: true,
  },
  {
    id: "alerta-ciudadana-bilbao",
    displayName: "Alerta Ciudadana Bilbao",
    handle: "@BilbaoVigilante",
    initials: "AB",
    avatarColor: "#16a34a",
    followerCount: 58000,
    summary:
      "Red vecinal que coordina incidencias urbanas, cortes de tráfico y alertas climáticas en tiempo real.",
    hasUnseenContent: false,
    notificationsEnabled: true,
  },
  {
    id: "radio-costa-comunitaria",
    displayName: "Radio Costa Comunitaria",
    handle: "@RadioCosta",
    initials: "RC",
    avatarColor: "#ea580c",
    followerCount: 31000,
    summary:
      "Emisora colaborativa que produce boletines ciudadanos sobre litoral, mareas y redes de apoyo costeras.",
    hasUnseenContent: true,
    notificationsEnabled: false,
  },
  {
    id: "movilidad-sevilla",
    displayName: "Movilidad Sevilla",
    handle: "@SevillaMueve",
    initials: "MS",
    avatarColor: "#0ea5e9",
    followerCount: 44000,
    summary:
      "Equipo que monitoriza transporte público, desvíos de tráfico y eventos masivos en Andalucía.",
    hasUnseenContent: false,
    notificationsEnabled: true,
  },
];
