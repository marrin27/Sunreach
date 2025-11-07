import { FOLLOWING_PROFILES } from "../../shared/data/following";

export { FOLLOWING_PROFILES };

// Tendencias vinculadas a la actividad de los medios seguidos. Complementan la
// navegación hacia "Explorar" sin duplicar el panel lateral de Inicio.
export const FOLLOWING_TRENDS = [
  {
    id: "seguimiento-planes-inviern",
    context: "Coberturas activas",
    topic: "Planes de contingencia invernal",
    meta: "4 equipos coordinando protocolos de frío",
  },
  {
    id: "radares-colaborativos",
    context: "Verificación",
    topic: "Paneles de radares comunitarios",
    meta: "Actualizados por redacciones vecinales",
  },
  {
    id: "movilidad-compartida",
    context: "Movilidad",
    topic: "Redes de movilidad compartida",
    meta: "Nuevo mapa colaborativo disponible",
  },
];

// Fuentes adicionales afines a las que ya se siguen desde la redacción.
export const FOLLOWING_SUGGESTIONS = [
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
    avatarColor: "#2563eb", // Azul corporativo unificado
  },
];
