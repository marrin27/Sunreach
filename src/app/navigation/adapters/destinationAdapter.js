/** Traduce destinos de UI (sidebar/aliases) a secciones y destinos internos válidos. */
import { ROUTE_REGISTRY } from "../config/routes.config";

const ROOT_ROUTE_DESTINATION_ENTRIES = ROUTE_REGISTRY
  .filter((route) => route.uiDestination && route.isSectionRoot)
  .map((route) => ({
    id: route.uiDestination,
    sectionId: route.sectionId,
    aliases: [route.uiDestination, route.sectionId],
  }));

const PROFILE_ROUTE = ROUTE_REGISTRY.find(
  (route) => route.uiDestination === "profile" && route.sectionId,
);

const PROFILE_DESTINATION_ENTRY = PROFILE_ROUTE
  ? {
      id: "profile",
      sectionId: PROFILE_ROUTE.sectionId,
      aliases: ["profile", PROFILE_ROUTE.sectionId],
    }
  : null;

const ROUTE_DESTINATION_ENTRIES = PROFILE_DESTINATION_ENTRY
  ? [...ROOT_ROUTE_DESTINATION_ENTRIES, PROFILE_DESTINATION_ENTRY]
  : ROOT_ROUTE_DESTINATION_ENTRIES;

const STATIC_DESTINATION_ENTRIES = [
  {
    id: "more",
    sectionId: null,
    aliases: ["more", "Más"],
    navigationMeta: {
      isStandalone: true,
    },
  },
];

export const DESTINATION_ENTRIES = [...ROUTE_DESTINATION_ENTRIES, ...STATIC_DESTINATION_ENTRIES];

function buildDestinationIndex(entries) {
  const destinationById = {};
  const destinationIdByAlias = {};

  entries.forEach((entry) => {
    const { id, aliases = [] } = entry;

    if (destinationById[id]) {
      throw new Error(`[destinationAdapter] Duplicate destination id: ${id}`);
    }

    destinationById[id] = entry;

    aliases.forEach((alias) => {
      if (destinationIdByAlias[alias]) {
        throw new Error(`[destinationAdapter] Duplicate destination alias: ${alias}`);
      }

      destinationIdByAlias[alias] = id;
    });
  });

  return {
    destinationById,
    destinationIdByAlias,
  };
}

const { destinationById: DESTINATION_BY_ID, destinationIdByAlias: DESTINATION_ID_BY_ALIAS } =
  buildDestinationIndex(DESTINATION_ENTRIES);

export const NAVIGATION_DESTINATIONS = Object.freeze(
  DESTINATION_ENTRIES.reduce((acc, entry) => {
    acc[entry.id.toUpperCase()] = entry.id;
    return acc;
  }, {}),
);

export function resolveDestinationId(destinationInput) {
  if (typeof destinationInput !== "string") {
    return null;
  }

  const normalizedInput = destinationInput.trim();
  if (!normalizedInput) {
    return null;
  }

  if (DESTINATION_BY_ID[normalizedInput]) {
    return normalizedInput;
  }

  return DESTINATION_ID_BY_ALIAS[normalizedInput] ?? null;
}

export function sectionFromDestination(destinationInput) {
  const destinationId = resolveDestinationId(destinationInput);
  if (!destinationId) {
    return null;
  }

  return DESTINATION_BY_ID[destinationId]?.sectionId ?? null;
}
