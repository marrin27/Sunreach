import { ROUTE_SECTION_IDS } from "./routes.config";

export const NAVIGATION_DESTINATIONS = {
  HOME: "home",
  EXPLORAR: "explore",
  FOROS: "foros",
  SIGUIENDO: "following",
  HISTORIAL: "history",
  NOTIFICACIONES: "notifications",
  LISTAS: "lists",
  PERFIL: "profile",
  MAS: "more",
};

const LABEL_TO_DESTINATION_ID = {
  Inicio: NAVIGATION_DESTINATIONS.HOME,
  Explorar: NAVIGATION_DESTINATIONS.EXPLORAR,
  Foros: NAVIGATION_DESTINATIONS.FOROS,
  Siguiendo: NAVIGATION_DESTINATIONS.SIGUIENDO,
  Historial: NAVIGATION_DESTINATIONS.HISTORIAL,
  Notificaciones: NAVIGATION_DESTINATIONS.NOTIFICACIONES,
  Listas: NAVIGATION_DESTINATIONS.LISTAS,
  Perfil: NAVIGATION_DESTINATIONS.PERFIL,
  "Más": NAVIGATION_DESTINATIONS.MAS,
};

const DESTINATION_TO_ROUTE_SECTION = {
  [NAVIGATION_DESTINATIONS.HOME]: ROUTE_SECTION_IDS.HOME,
  [NAVIGATION_DESTINATIONS.EXPLORAR]: ROUTE_SECTION_IDS.EXPLORAR,
  [NAVIGATION_DESTINATIONS.FOROS]: ROUTE_SECTION_IDS.FOROS,
  [NAVIGATION_DESTINATIONS.SIGUIENDO]: ROUTE_SECTION_IDS.SIGUIENDO,
  [NAVIGATION_DESTINATIONS.HISTORIAL]: ROUTE_SECTION_IDS.HISTORIAL,
  [NAVIGATION_DESTINATIONS.NOTIFICACIONES]: ROUTE_SECTION_IDS.NOTIFICACIONES,
  [NAVIGATION_DESTINATIONS.LISTAS]: ROUTE_SECTION_IDS.LISTAS,
  [NAVIGATION_DESTINATIONS.PERFIL]: ROUTE_SECTION_IDS.PERFIL,
};

export function resolveDestinationId(destinationInput) {
  if (typeof destinationInput !== "string") {
    return null;
  }

  const normalizedInput = destinationInput.trim();
  if (!normalizedInput) {
    return null;
  }

  if (DESTINATION_TO_ROUTE_SECTION[normalizedInput]) {
    return normalizedInput;
  }

  return LABEL_TO_DESTINATION_ID[normalizedInput] ?? null;
}

export function sectionFromDestination(destinationInput) {
  const destinationId = resolveDestinationId(destinationInput);
  if (!destinationId) {
    return null;
  }

  return DESTINATION_TO_ROUTE_SECTION[destinationId] ?? null;
}
