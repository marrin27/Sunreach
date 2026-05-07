/**
 * Profile recommendation and mutual-connection fixtures keyed by handle.
 *
 * @type {Record<string, Object>}
 */
export const PROFILE_RECOMMENDATIONS = {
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
    "recommendedProfiles": [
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
    "recommendedProfiles": [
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
    "recommendedProfiles": [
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
    "recommendedProfiles": [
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
    "recommendedProfiles": [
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
    "recommendedProfiles": [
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
    "recommendedProfiles": []
  },
  "@culturaurbana": {
    "mutualConnections": [],
    "recommendedProfiles": []
  },
  "@clima_directo": {
    "mutualConnections": [],
    "recommendedProfiles": []
  },
  "@tecnofiles": {
    "mutualConnections": [],
    "recommendedProfiles": []
  },
  "@datahub_energy": {
    "mutualConnections": [],
    "recommendedProfiles": []
  },
  "@frentevecinal": {
    "mutualConnections": [],
    "recommendedProfiles": []
  }
};
