/**
 * Raw mock datasets for the Following experience.
 *
 * Consumers should read hydrated rows from
 * `features/following/repositories/followingRepository` so profile identity
 * fields stay aligned with the canonical profile registry.
 */

/**
 * Profile rows for the Following interface.
 *
 * @type {Array<Object>}
 */
export const FOLLOWING_PROFILES_DATASET = [
  {
    id: "agencia-global",
    displayName: "Agencia Global",
    handle: "@agenciaglobal",
    initials: "AG",
    avatarColor: "#2563eb",
    avatarUrl:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
    followerCount: 125000,
    summary:
      "Centraliza verificaciones internacionales en coordinación con redacciones locales asociadas.",
    hasUnseenContent: true,
    notificationsEnabled: true,
    tags: ["Coberturas globales", "Verificación", "Redes colaborativas"],
  },
  {
    id: "alerta-ciudadana-bilbao",
    displayName: "Alerta Ciudadana Bilbao",
    handle: "@BilbaoVigilante",
    initials: "AB",
    avatarColor: "#16a34a",
    avatarUrl:
      "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=200&q=80",
    followerCount: 58000,
    summary:
      "Red vecinal que coordina incidencias urbanas, cortes de tráfico y alertas climáticas en tiempo real.",
    hasUnseenContent: false,
    notificationsEnabled: true,
    tags: ["Movilidad urbana", "Alertas climáticas", "Redes de apoyo"],
  },
  {
    id: "radio-costa-comunitaria",
    displayName: "Radio Costa Comunitaria",
    handle: "@RadioCosta",
    initials: "RC",
    avatarColor: "#0f766e",
    avatarUrl:
      "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=200&q=80",
    followerCount: 31000,
    summary:
      "Emisora colaborativa que produce boletines ciudadanos sobre litoral, mareas y redes de apoyo costeras.",
    hasUnseenContent: true,
    notificationsEnabled: false,
    tags: ["Alertas marítimas", "Redes de apoyo", "Voluntariado costero"],
  },
  {
    id: "movilidad-sevilla",
    displayName: "Movilidad Sevilla",
    handle: "@SevillaMueve",
    initials: "MS",
    avatarColor: "#2563eb",
    avatarUrl:
      "https://images.unsplash.com/photo-1536148935331-408321065b18?auto=format&fit=crop&w=200&q=80",
    followerCount: 44000,
    summary:
      "Equipo que monitoriza transporte público, desvíos de tráfico y eventos masivos en Andalucía.",
    hasUnseenContent: false,
    notificationsEnabled: true,
    tags: ["Movilidad urbana", "Datos abiertos", "Eventos en directo"],
  },
];

/**
 * Suggested profile rows for the Following aside and discovery flows.
 *
 * @type {Array<Object>}
 */
export const FOLLOWING_SUGGESTIONS_DATASET = [
  {
    id: "laboratorio-clima",
    displayName: "Laboratorio Clima Urbano",
    handle: "@climaurbano",
    reason: "Comparte alertas hiperlocales sobre eventos meteorológicos extremos",
    initials: "LC",
    avatarColor: "#7c3aed",
  },
  {
    id: "datosmovilidad",
    displayName: "Datos de Movilidad",
    handle: "@datosmovilidad",
    reason: "Publica tableros abiertos de transporte y tráfico en grandes ciudades",
    initials: "DM",
    avatarColor: "#0f766e",
  },
  {
    id: "rescate-costero",
    displayName: "Rescate Costero",
    handle: "@rescatecostero",
    reason: "Organiza cadenas de voluntariado para litoral y comunidades pesqueras",
    initials: "RC",
    avatarColor: "#2563eb",
  },
];
