import { USER_CORE_DATASET } from "./core";
import { normalizeCanonicalHandle } from "../canonical";

/**
 * Resolves canonical identity fields for a recommendation entry.
 *
 * `bio` is included here (not just display identity) because recommendation
 * and mutual-connection cards must show the same bio as the user's own
 * profile. Do not hand-write a separate description for these cards; it will
 * drift from the canonical bio the moment either one is edited.
 *
 * @param {string} handle - User handle.
 * @param {Object} [fallback={}] - Fallback identity values, used only for
 * handles that aren't in the canonical dataset.
 * @returns {Object} Identity fields for the entry.
 */
function getUserIdentity(handle, fallback = {}) {
  const normalizedHandle = normalizeCanonicalHandle(handle);
  const canonicalUser = USER_CORE_DATASET[normalizedHandle] ?? {};

  return {
    displayName: canonicalUser.displayName ?? fallback.displayName ?? "",
    initials: canonicalUser.initials ?? fallback.initials ?? "",
    avatarUrl: canonicalUser.avatarUrl ?? fallback.avatarUrl ?? null,
    bio: canonicalUser.bio ?? fallback.bio ?? "",
  };
}

/**
 * Hydrates a recommendation or mutual connection object with canonical identity.
 *
 * `description` now mirrors the canonical bio so recommendation cards never
 * show different copy than the user's real profile. The fixture's own
 * `description` (if any) is kept only as a last-resort fallback for handles
 * with no canonical bio yet.
 *
 * @param {Object} entry - Raw recommendation entry.
 * @returns {Object} Hydrated recommendation entry.
 */
function hydrateRecommendationEntry(entry = {}) {
  const identity = getUserIdentity(entry.handle, entry);

  return {
    ...entry,
    ...identity,
    description: identity.bio || entry.description || "",
  };
}

/**
 * Hydrates a recommendation dataset keyed by handle.
 *
 * @param {Object} data - Raw recommendation data.
 * @returns {Object} Hydrated recommendation data.
 */
function hydrateRecommendationList(data = {}) {
  return {
    mutualConnections: Array.isArray(data.mutualConnections)
      ? data.mutualConnections.map(hydrateRecommendationEntry)
      : [],
    recommendedUsers: Array.isArray(data.recommendedUsers)
      ? data.recommendedUsers.map(hydrateRecommendationEntry)
      : [],
  };
}

/**
 * User recommendation and mutual-connection fixtures keyed by handle.
 *
 * The `description` field on each entry below is now only a fallback for
 * handles missing a canonical bio; it is not shown when a bio exists. Prefer
 * fixing the bio in the docs collection over editing description here.
 *
 * @type {Record<string, Object>}
 */
const RAW_USER_RECOMMENDATIONS = {
  "@tu_redaccion": {
    "mutualConnections": [
      {
        "id": "agenciaglobal",
        "displayName": "Agencia Global",
        "handle": "@agenciaglobal",
        "initials": "AG"
      },
      {
        "id": "bilbao-vigilante",
        "displayName": "Alerta Ciudadana Bilbao",
        "handle": "@BilbaoVigilante",
        "initials": "AB"
      }
    ],
    "recommendedUsers": [
      {
        "id": "bilbao-vigilante",
        "displayName": "Alerta Ciudadana Bilbao",
        "handle": "@BilbaoVigilante",
        "initials": "AB",
        "description": "Red vecinal que monitoriza incidencias urbanas en tiempo real."
      },
      {
        "id": "sevilla-mueve",
        "displayName": "Movilidad Sevilla",
        "handle": "@SevillaMueve",
        "initials": "MS",
        "description": "Equipo que coordina alertas de transporte público en Andalucía."
      },
      {
        "id": "radio-costa",
        "displayName": "Radio Costa Comunitaria",
        "handle": "@RadioCosta",
        "initials": "RC",
        "description": "Emisora costera que organiza cadenas solidarias y coberturas locales."
      }
    ]
  },
  "@agenciaglobal": {
    "mutualConnections": [
      {
        "id": "laracampos",
        "displayName": "Lara Campos",
        "handle": "@laracampos",
        "initials": "LC"
      },
      {
        "id": "marcos-datos",
        "displayName": "Marcos Datos",
        "handle": "@datosmarcos",
        "initials": "MD"
      },
      {
        "id": "bruselas-analitica",
        "displayName": "Analítica Bruselas",
        "handle": "@an_brussels",
        "initials": "AB"
      }
    ],
    "recommendedUsers": [
      {
        "id": "bilbao-vigilante",
        "displayName": "Alerta Ciudadana Bilbao",
        "handle": "@BilbaoVigilante",
        "initials": "AB",
        "description": "Red vecinal que monitoriza incidencias urbanas en tiempo real."
      },
      {
        "id": "sevilla-mueve",
        "displayName": "Movilidad Sevilla",
        "handle": "@SevillaMueve",
        "initials": "MS",
        "description": "Alertas de transporte colaborativas en Andalucía."
      },
      {
        "id": "radio-costa",
        "displayName": "Radio Costa Comunitaria",
        "handle": "@RadioCosta",
        "initials": "RC",
        "description": "Emisora costera que organiza cadenas solidarias y coberturas locales."
      }
    ]
  },
  "@radardeportivo": {
    "mutualConnections": [
      {
        "id": "helenapitlane",
        "displayName": "Helena PitLane",
        "handle": "@helenapitlane",
        "initials": "HP"
      },
      {
        "id": "tobias-analytics",
        "displayName": "Tobias Analytics",
        "handle": "@tobiracing",
        "initials": "TA"
      }
    ],
    "recommendedUsers": [
      {
        "id": "tu_redaccion",
        "displayName": "Redacción 24/7",
        "handle": "@tu_redaccion",
        "initials": "TU",
        "description": "Cobertura transversal con foco en coordinación ciudadana."
      },
      {
        "id": "sevilla-mueve",
        "displayName": "Movilidad Sevilla",
        "handle": "@SevillaMueve",
        "initials": "MS",
        "description": "Alertas de transporte colaborativas en Andalucía."
      },
      {
        "id": "radio-costa",
        "displayName": "Radio Costa Comunitaria",
        "handle": "@RadioCosta",
        "initials": "RC",
        "description": "Narrativas locales con seguimiento de eventos deportivos costeros."
      }
    ]
  },
  "@bilbaovigilante": {
    "mutualConnections": [
      {
        "id": "tu_redaccion",
        "displayName": "Redacción 24/7",
        "handle": "@tu_redaccion",
        "initials": "TU"
      },
      {
        "id": "radio-costa",
        "displayName": "Radio Costa Comunitaria",
        "handle": "@RadioCosta",
        "initials": "RC"
      }
    ],
    "recommendedUsers": [
      {
        "id": "tu_redaccion",
        "displayName": "Redacción 24/7",
        "handle": "@tu_redaccion",
        "initials": "TU",
        "description": "Equipo coordinador de coberturas ciudadanas a nivel estatal."
      },
      {
        "id": "sevilla-mueve",
        "displayName": "Movilidad Sevilla",
        "handle": "@SevillaMueve",
        "initials": "MS",
        "description": "Alertas de transporte colaborativas en Andalucía."
      }
    ]
  },
  "@sevillamueve": {
    "mutualConnections": [
      {
        "id": "tu_redaccion",
        "displayName": "Redacción 24/7",
        "handle": "@tu_redaccion",
        "initials": "TU"
      },
      {
        "id": "bilbao-vigilante",
        "displayName": "Alerta Ciudadana Bilbao",
        "handle": "@BilbaoVigilante",
        "initials": "AB"
      }
    ],
    "recommendedUsers": [
      {
        "id": "radio-costa",
        "displayName": "Radio Costa Comunitaria",
        "handle": "@RadioCosta",
        "initials": "RC",
        "description": "Emisora vecinal con cobertura especial de emergencias costeras."
      },
      {
        "id": "tu_redaccion",
        "displayName": "Redacción 24/7",
        "handle": "@tu_redaccion",
        "initials": "TU",
        "description": "Redacción que coordina la red nacional de alertas."
      }
    ]
  },
  "@radiocosta": {
    "mutualConnections": [
      {
        "id": "tu_redaccion",
        "displayName": "Redacción 24/7",
        "handle": "@tu_redaccion",
        "initials": "TU"
      },
      {
        "id": "bilbao-vigilante",
        "displayName": "Alerta Ciudadana Bilbao",
        "handle": "@BilbaoVigilante",
        "initials": "AB"
      }
    ],
    "recommendedUsers": [
      {
        "id": "agenciaglobal",
        "displayName": "Agencia Global",
        "handle": "@agenciaglobal",
        "initials": "AG",
        "description": "Cobertura internacional con verificaciones colaborativas."
      },
      {
        "id": "sevilla-mueve",
        "displayName": "Movilidad Sevilla",
        "handle": "@SevillaMueve",
        "initials": "MS",
        "description": "Alertas urbanas con foco en accesibilidad e inclusión."
      }
    ]
  },
  "@investigacionciudadana": {
    "mutualConnections": [],
    "recommendedUsers": []
  },
  "@culturaurbana": {
    "mutualConnections": [],
    "recommendedUsers": []
  },
  "@clima_directo": {
    "mutualConnections": [],
    "recommendedUsers": []
  },
  "@tecnofiles": {
    "mutualConnections": [],
    "recommendedUsers": []
  },
  "@datahub_energy": {
    "mutualConnections": [],
    "recommendedUsers": []
  },
  "@frentevecinal": {
    "mutualConnections": [],
    "recommendedUsers": []
  }
};

export const USER_RECOMMENDATIONS = Object.fromEntries(
  Object.entries(RAW_USER_RECOMMENDATIONS).map(([handle, data]) => [
    normalizeCanonicalHandle(handle),
    hydrateRecommendationList(data),
  ])
);
