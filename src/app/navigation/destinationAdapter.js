import { ROUTE_REGISTRY } from "./routes.config";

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

const SECTION_DESTINATIONS = ROUTE_REGISTRY.reduce((acc, route) => {
  if (route.uiDestination) {
    acc[route.sectionId] = route.uiDestination;
  }
  return acc;
}, {});

const LABEL_TO_DESTINATION_ID = {
  ...Object.fromEntries(Object.entries(SECTION_DESTINATIONS).map(([sectionId, destinationId]) => [sectionId, destinationId])),
  "Más": NAVIGATION_DESTINATIONS.MAS,
};

const DESTINATION_TO_ROUTE_SECTION = Object.entries(SECTION_DESTINATIONS).reduce(
  (acc, [sectionId, destinationId]) => {
    acc[destinationId] = sectionId;
    return acc;
  },
  {},
);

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
