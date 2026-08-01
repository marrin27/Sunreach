import { USER_CORE_DATASET } from "./core";
import { normalizeCanonicalHandle } from "../canonical";

/**
 * Resolves canonical identity fields for a timeline entry.
 *
 * @param {string} handle - User handle.
 * @param {Object} [fallback={}] - Fallback identity values.
 * @returns {Object} Identity fields for the entry.
 */
function getUserIdentity(handle, fallback = {}) {
  const normalizedHandle = normalizeCanonicalHandle(handle);
  const canonicalUser = USER_CORE_DATASET[normalizedHandle] ?? {};

  return {
    displayName: canonicalUser.displayName ?? fallback.displayName ?? "",
    initials: canonicalUser.initials ?? fallback.initials ?? "",
    avatarUrl: canonicalUser.avatarUrl ?? fallback.avatarUrl ?? null,
  };
}

/**
 * Hydrates a timeline entry and its nested comments with canonical identity.
 *
 * @param {Object} entry - Raw timeline entry.
 * @returns {Object} Hydrated timeline entry.
 */
function hydrateTimelineEntry(entry = {}) {
  return {
    ...entry,
    ...getUserIdentity(entry.handle, entry),
    comments: Array.isArray(entry.comments)
      ? entry.comments.map(hydrateTimelineEntry)
      : [],
  };
}

/**
 * Hydrates a collection of timeline entries.
 *
 * @param {Array<Object>} entries - Raw timeline entries.
 * @returns {Array<Object>} Hydrated timeline entries.
 */
function hydrateTimelineEntries(entries = []) {
  return Array.isArray(entries) ? entries.map(hydrateTimelineEntry) : [];
}

const RAW_USER_TIMELINES = {
  "@tu_redaccion": [
    {
      "id": "tu-001",
      "displayName": "Redacción 24/7",
      "handle": "@tu_redaccion",
      "initials": "TU",
      "avatarUrl": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T06:40:00.000Z",
      "text": "Anclamos la guía colaborativa para nuevas alertas. Incluye protocolos, formularios de verificación y calendario de guardias.",
      "media": "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80",
      "stats": {
        "replies": 94,
        "retweets": 210,
        "likes": 1650,
        "dislikes": 9,
        "views": 90500
      },
      "comments": []
    },
    {
      "id": "tu-002",
      "displayName": "Redacción 24/7",
      "handle": "@tu_redaccion",
      "initials": "TU",
      "avatarUrl": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T09:10:00.000Z",
      "text": "Agenda de la tarde: verificaciones climáticas con vecindarios costeros y cobertura de transporte alternativo.",
      "stats": {
        "replies": 58,
        "retweets": 132,
        "likes": 980,
        "dislikes": 6,
        "views": 48200
      },
      "comments": []
    },
    {
      "id": "tu-003",
      "displayName": "Redacción 24/7",
      "handle": "@tu_redaccion",
      "initials": "TU",
      "avatarUrl": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T07:20:00.000Z",
      "text": "Enlace abierto al panel de incidencias. Añadimos capa colaborativa con responsables de cada barrio para agilizar respuesta.",
      "stats": {
        "replies": 41,
        "retweets": 98,
        "likes": 712,
        "dislikes": 4,
        "views": 35800
      },
      "comments": []
    },
    {
      "id": "tu-004",
      "displayName": "Redacción 24/7",
      "handle": "@tu_redaccion",
      "initials": "TU",
      "avatarUrl": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-17T20:10:00.000Z",
      "text": "Checklist actualizada de fuentes verificadas para la cobertura nocturna. Incluye enlaces directos al drive y responsables por turno.",
      "stats": {
        "replies": 33,
        "retweets": 76,
        "likes": 590,
        "dislikes": 3,
        "views": 27100
      },
      "comments": []
    },
    {
      "id": "tu-005",
      "displayName": "Redacción 24/7",
      "handle": "@tu_redaccion",
      "initials": "TU",
      "avatarUrl": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-17T15:45:00.000Z",
      "text": "Compartimos mapa interactivo de incidencias vecinales con capas por barrio y alertas meteorológicas sincronizadas.",
      "media": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80",
      "stats": {
        "replies": 47,
        "retweets": 120,
        "likes": 880,
        "dislikes": 5,
        "views": 40200
      },
      "comments": []
    },
    {
      "id": "tu-006",
      "displayName": "Redacción 24/7",
      "handle": "@tu_redaccion",
      "initials": "TU",
      "avatarUrl": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-17T09:30:00.000Z",
      "text": "Abrimos guardia temprana con seguimiento a cortes eléctricos. Añadimos formulario rápido para que la comunidad reporte restablecimientos.",
      "stats": {
        "replies": 24,
        "retweets": 64,
        "likes": 530,
        "dislikes": 2,
        "views": 25500
      },
      "comments": []
    },
    {
      "id": "tu-007",
      "displayName": "Redacción 24/7",
      "handle": "@tu_redaccion",
      "initials": "TU",
      "avatarUrl": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-16T22:05:00.000Z",
      "text": "Resumen de protocolos de evacuación vecinal revisados con protección civil. Incluye enlaces a kits de emergencia y radios comunitarias.",
      "stats": {
        "replies": 29,
        "retweets": 81,
        "likes": 610,
        "dislikes": 3,
        "views": 31100
      },
      "comments": []
    }
  ],
  "@agenciaglobal": [
    {
      "id": "ag-001",
      "displayName": "Agencia Global",
      "handle": "@agenciaglobal",
      "initials": "AG",
      "avatarUrl": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
      "tone": "Última hora",
      "newsedAt": "2024-10-18T07:40:00.000Z",
      "text": "Hilo verificado | El Consejo Europeo aprueba el mecanismo de ajuste eléctrico. Añadimos una infografía interactiva con el impacto por región.",
      "media": "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
      "stats": {
        "replies": 328,
        "retweets": 712,
        "likes": 2480,
        "dislikes": 31,
        "views": 210400
      },
      "comments": [
        {
          "id": "ag-001-c1",
          "displayName": "Lara Campos",
          "handle": "@laracampos",
          "initials": "LC",
          "avatarUrl": "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
          "newsedAt": "2024-10-18T08:05:00.000Z",
          "text": "Ojo al impacto regional del mecanismo. Están revisando contratos marco con comercializadoras locales en menos de 48 h.",
          "likes": 214,
          "dislikes": 4,
          "isVerified": true,
          "replies": [
            {
              "id": "ag-001-c1-r1",
              "displayName": "DataHub Energy",
              "handle": "@datahub_energy",
              "initials": "DE",
              "avatarUrl": "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?auto=format&fit=crop&w=200&q=80",
              "newsedAt": "2024-10-18T08:12:00.000Z",
              "text": "Tablero actualizado con las series horarias, añadimos comparativa con el trimestre anterior.",
              "likes": 61,
              "dislikes": 1
            },
            {
              "id": "ag-001-c1-r2",
              "displayName": "María Grid",
              "handle": "@maria_grid",
              "initials": "MG",
              "avatarUrl": "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=200&q=80",
              "newsedAt": "2024-10-18T08:18:00.000Z",
              "text": "Las comunidades energéticas piden sesión técnica esta tarde. Abrimos hilo colaborativo para preguntas.",
              "likes": 43,
              "dislikes": 0
            },
            {
              "id": "ag-001-c1-r3",
              "displayName": "Radio Costa Comunitaria",
              "handle": "@RadioCosta",
              "initials": "RC",
              "avatarUrl": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
              "newsedAt": "2024-10-18T08:24:00.000Z",
              "text": "Estamos recopilando testimonios en directo. ¿Algún enlace fiable a los borradores técnicos?",
              "likes": 29,
              "dislikes": 1
            },
            {
              "id": "ag-001-c1-r4",
              "displayName": "Movilidad Bilbao",
              "handle": "@BilbaoMov",
              "initials": "MB",
              "avatarUrl": "https://images.unsplash.com/photo-1528892952291-009c663ce843?auto=format&fit=crop&w=200&q=80",
              "newsedAt": "2024-10-18T08:26:00.000Z",
              "text": "Hemos visto picos de demanda en estaciones clave. Subiremos un gráfico de aforos a mediodía.",
              "likes": 22,
              "dislikes": 0
            },
            {
              "id": "ag-001-c1-r5",
              "displayName": "Periodismo Sin Filtro",
              "handle": "@psinfiltro",
              "initials": "PF",
              "avatarUrl": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
              "newsedAt": "2024-10-18T08:31:00.000Z",
              "text": "Actualizamos la pieza con la letra pequeña de los contratos. Hay cláusulas espejo en tres regiones.",
              "likes": 51,
              "dislikes": 3
            },
            {
              "id": "ag-001-c1-r6",
              "displayName": "Analítica Bruselas",
              "handle": "@an_brussels",
              "initials": "AB",
              "avatarUrl": "https://images.unsplash.com/photo-1511367461989-f85a21fda167?auto=format&fit=crop&w=200&q=80",
              "newsedAt": "2024-10-18T08:35:00.000Z",
              "text": "Enviamos captura del anexo 4. Hay un glosario con métricas de resiliencia energética.",
              "likes": 34,
              "dislikes": 1
            },
            {
              "id": "ag-001-c1-r7",
              "displayName": "Radar Deportivo",
              "handle": "@radardeportivo",
              "initials": "RD",
              "avatarUrl": "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
              "newsedAt": "2024-10-18T08:38:00.000Z",
              "text": "En el circuito vimos protocolos similares para cortes de energía. ¿Algún paralelismo que podamos mencionar?",
              "likes": 17,
              "dislikes": 2
            },
            {
              "id": "ag-001-c1-r8",
              "displayName": "Lara Campos",
              "handle": "@laracampos",
              "initials": "LC",
              "avatarUrl": "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
              "newsedAt": "2024-10-18T08:42:00.000Z",
              "text": "Añadimos checklist de preguntas para la rueda de prensa. Incluye salvaguardas y plazos.",
              "likes": 46,
              "dislikes": 0
            },
            {
              "id": "ag-001-c1-r9",
              "displayName": "DataHub Energy",
              "handle": "@datahub_energy",
              "initials": "DE",
              "avatarUrl": "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?auto=format&fit=crop&w=200&q=80",
              "newsedAt": "2024-10-18T08:45:00.000Z",
              "text": "Nuevo cuadro interactivo con escenarios de consumo. Importante: las hipótesis de base están documentadas.",
              "likes": 39,
              "dislikes": 0
            },
            {
              "id": "ag-001-c1-r10",
              "displayName": "María Grid",
              "handle": "@maria_grid",
              "initials": "MG",
              "avatarUrl": "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=200&q=80",
              "newsedAt": "2024-10-18T08:48:00.000Z",
              "text": "Ojo con la sección de alertas tempranas: se priorizarán nodos críticos urbanos.",
              "likes": 28,
              "dislikes": 1
            }
          ]
        },
        {
          "id": "ag-001-c2",
          "displayName": "Periodismo Sin Filtro",
          "handle": "@psinfiltro",
          "initials": "PF",
          "avatarUrl": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
          "newsedAt": "2024-10-18T08:02:00.000Z",
          "text": "Confirmado: la cláusula de emergencia contempla revisar los cupos de importación LNG cada 90 días.",
          "likes": 87,
          "dislikes": 3,
          "replies": [
            {
              "id": "ag-001-c2-r1",
              "displayName": "Analítica Bruselas",
              "handle": "@an_brussels",
              "initials": "AB",
              "avatarUrl": "https://images.unsplash.com/photo-1511367461989-f85a21fda167?auto=format&fit=crop&w=200&q=80",
              "newsedAt": "2024-10-18T08:10:00.000Z",
              "text": "Ese anexo detalla qué industrias tendrán acceso prioritario. Subimos extracto al drive comunitario.",
              "likes": 38,
              "dislikes": 2
            },
            {
              "id": "ag-001-c2-r2",
              "displayName": "Radio Costa Comunitaria",
              "handle": "@RadioCosta",
              "initials": "RC",
              "avatarUrl": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
              "newsedAt": "2024-10-18T08:14:00.000Z",
              "text": "¿Algún calendario preliminar para las revisiones trimestrales? Estamos preparando cobertura regional.",
              "likes": 19,
              "dislikes": 1
            },
            {
              "id": "ag-001-c2-r3",
              "displayName": "Movilidad Bilbao",
              "handle": "@BilbaoMov",
              "initials": "MB",
              "avatarUrl": "https://images.unsplash.com/photo-1528892952291-009c663ce843?auto=format&fit=crop&w=200&q=80",
              "newsedAt": "2024-10-18T08:16:00.000Z",
              "text": "Enviamos métricas de consumo para la red de transporte. Pueden servir como caso de estrés.",
              "likes": 21,
              "dislikes": 0
            },
            {
              "id": "ag-001-c2-r4",
              "displayName": "Periodismo Sin Filtro",
              "handle": "@psinfiltro",
              "initials": "PF",
              "avatarUrl": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
              "newsedAt": "2024-10-18T08:19:00.000Z",
              "text": "Tenemos acceso al borrador legal. Si alguien necesita revisar la cláusula de emergencia, avisad.",
              "likes": 33,
              "dislikes": 2
            },
            {
              "id": "ag-001-c2-r5",
              "displayName": "Analítica Bruselas",
              "handle": "@an_brussels",
              "initials": "AB",
              "avatarUrl": "https://images.unsplash.com/photo-1511367461989-f85a21fda167?auto=format&fit=crop&w=200&q=80",
              "newsedAt": "2024-10-18T08:22:00.000Z",
              "text": "El anexo 6 habla de interoperabilidad con sistemas municipales. Subimos notas al drive.",
              "likes": 27,
              "dislikes": 1
            },
            {
              "id": "ag-001-c2-r6",
              "displayName": "Radar Deportivo",
              "handle": "@radardeportivo",
              "initials": "RD",
              "avatarUrl": "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
              "newsedAt": "2024-10-18T08:25:00.000Z",
              "text": "En campeonatos usamos matrices de contingencia. ¿Podrían servir como modelo para la priorización?",
              "likes": 14,
              "dislikes": 1
            },
            {
              "id": "ag-001-c2-r7",
              "displayName": "Lara Campos",
              "handle": "@laracampos",
              "initials": "LC",
              "avatarUrl": "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
              "newsedAt": "2024-10-18T08:28:00.000Z",
              "text": "Hay un cuadro de seguimiento ciudadano en marcha. Añadimos preguntas sobre impacto en tarifas.",
              "likes": 25,
              "dislikes": 0
            },
            {
              "id": "ag-001-c2-r8",
              "displayName": "DataHub Energy",
              "handle": "@datahub_energy",
              "initials": "DE",
              "avatarUrl": "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?auto=format&fit=crop&w=200&q=80",
              "newsedAt": "2024-10-18T08:33:00.000Z",
              "text": "Subimos un CSV con los escenarios de importación. Incluye supuestos y fuentes.",
              "likes": 31,
              "dislikes": 0
            },
            {
              "id": "ag-001-c2-r9",
              "displayName": "María Grid",
              "handle": "@maria_grid",
              "initials": "MG",
              "avatarUrl": "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=200&q=80",
              "newsedAt": "2024-10-18T08:36:00.000Z",
              "text": "Recordad que el plan piloto empieza en tres nodos críticos. Compartiremos métricas de arranque.",
              "likes": 23,
              "dislikes": 0
            },
            {
              "id": "ag-001-c2-r10",
              "displayName": "Radio Costa Comunitaria",
              "handle": "@RadioCosta",
              "initials": "RC",
              "avatarUrl": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
              "newsedAt": "2024-10-18T08:40:00.000Z",
              "text": "Dejamos un formulario para que oyentes envíen incidencias de suministro. Lo abrimos a las 10:00.",
              "likes": 18,
              "dislikes": 1
            }
          ]
        }
      ]
    },
    {
      "id": "ag-002",
      "displayName": "Agencia Global",
      "handle": "@agenciaglobal",
      "initials": "AG",
      "avatarUrl": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T09:20:00.000Z",
      "text": "Nueva alerta de movilidad: la línea 6 de metro reduce frecuencia por mantenimiento. Compartimos alternativas y mapa actualizado.",
      "stats": {
        "replies": 91,
        "retweets": 203,
        "likes": 980,
        "dislikes": 6,
        "views": 54300
      },
      "comments": [
        {
          "id": "ag-002-c1",
          "displayName": "Movilidad Bilbao",
          "handle": "@BilbaoMov",
          "initials": "MB",
          "avatarUrl": "https://images.unsplash.com/photo-1528892952291-009c663ce843?auto=format&fit=crop&w=200&q=80",
          "newsedAt": "2024-10-18T09:05:00.000Z",
          "text": "Añadimos mapa colaborativo con las paradas en servicio y los refuerzos de autobús lanzadera.",
          "likes": 54,
          "dislikes": 1,
          "replies": []
        }
      ]
    },
    {
      "id": "ag-003",
      "displayName": "Agencia Global",
      "handle": "@agenciaglobal",
      "initials": "AG",
      "avatarUrl": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T07:00:00.000Z",
      "media": "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
      "text": "En directo desde el centro de coordinación ciudadana. Voluntariado local activa red de apoyo logístico para barrios sin suministro eléctrico.",
      "stats": {
        "replies": 64,
        "retweets": 150,
        "likes": 1340,
        "dislikes": 12,
        "views": 86500
      },
      "comments": []
    },
    {
      "id": "ag-004",
      "displayName": "Agencia Global",
      "handle": "@agenciaglobal",
      "initials": "AG",
      "avatarUrl": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-17T19:10:00.000Z",
      "text": "Abrimos tablero colaborativo para recopilar preguntas ciudadanas sobre el plan energético. Únete al documento compartido y aporta tus dudas.",
      "stats": {
        "replies": 43,
        "retweets": 120,
        "likes": 890,
        "dislikes": 4,
        "views": 40210
      },
      "comments": []
    }
  ],
  "@radardeportivo": [
    {
      "id": "rd-001",
      "displayName": "Radar Deportivo",
      "handle": "@radardeportivo",
      "initials": "RD",
      "avatarUrl": "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-17T22:15:00.000Z",
      "text": "Mapa interactivo | Así ajustó McLaren la carga aerodinámica en la curva 11. Comparamos telemetría de Singapur vs Austin.",
      "stats": {
        "replies": 117,
        "retweets": 304,
        "likes": 1897,
        "dislikes": 18,
        "views": 154200
      },
      "comments": []
    },
    {
      "id": "rd-002",
      "displayName": "Radar Deportivo",
      "handle": "@radardeportivo",
      "initials": "RD",
      "avatarUrl": "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T08:10:00.000Z",
      "text": "McLaren mantiene la especificación aerodinámica de Singapur. Norris prioriza estabilidad en curvas medias. Subimos gráfico interactivo.",
      "stats": {
        "replies": 96,
        "retweets": 205,
        "likes": 1430,
        "dislikes": 16,
        "views": 98800
      },
      "comments": []
    },
    {
      "id": "rd-003",
      "displayName": "Radar Deportivo",
      "handle": "@radardeportivo",
      "initials": "RD",
      "avatarUrl": "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T05:20:00.000Z",
      "media": "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80",
      "text": "El box prueba nuevo piso con sensores de presión. Mostramos lectura comparada del eje trasero con datos del FP1.",
      "stats": {
        "replies": 58,
        "retweets": 129,
        "likes": 960,
        "dislikes": 9,
        "views": 68700
      },
      "comments": []
    }
  ],
  "@bilbaovigilante": [
    {
      "id": "ab-001",
      "displayName": "Alerta Ciudadana Bilbao",
      "handle": "@BilbaoVigilante",
      "initials": "AB",
      "avatarUrl": "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-17T21:30:00.000Z",
      "text": "Actualizamos el mapa de incidencias con cortes previstos por el temporal. Envía fotos geolocalizadas desde la app comunitaria.",
      "stats": {
        "replies": 36,
        "retweets": 84,
        "likes": 402,
        "dislikes": 1,
        "views": 18400
      },
      "comments": []
    },
    {
      "id": "ab-002",
      "displayName": "Alerta Ciudadana Bilbao",
      "handle": "@BilbaoVigilante",
      "initials": "AB",
      "avatarUrl": "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T09:45:00.000Z",
      "text": "Voluntariado confirma retirada de ramas en Avenida Universidades. Mantén precaución por charcos profundos.",
      "stats": {
        "replies": 12,
        "retweets": 29,
        "likes": 210,
        "dislikes": 0,
        "views": 5200
      },
      "comments": []
    }
  ],
  "@sevillamueve": [
    {
      "id": "ms-001",
      "displayName": "Movilidad Sevilla",
      "handle": "@SevillaMueve",
      "initials": "MS",
      "avatarUrl": "https://images.unsplash.com/photo-1536148935331-408321065b18?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-16T18:25:00.000Z",
      "text": "Guía colaborativa con rutas seguras en bici durante las obras del tranvía. Incluye accesibilidad y fuentes de agua.",
      "stats": {
        "replies": 21,
        "retweets": 48,
        "likes": 312,
        "dislikes": 1,
        "views": 9800
      },
      "comments": []
    },
    {
      "id": "ms-002",
      "displayName": "Movilidad Sevilla",
      "handle": "@SevillaMueve",
      "initials": "MS",
      "avatarUrl": "https://images.unsplash.com/photo-1536148935331-408321065b18?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T09:20:00.000Z",
      "text": "Refuerzo de Tussam en líneas C1 y C2 por partido en el estadio. Sumamos voluntariado para señalizar paradas temporales.",
      "stats": {
        "replies": 9,
        "retweets": 23,
        "likes": 198,
        "dislikes": 0,
        "views": 4100
      },
      "comments": []
    }
  ],
  "@radiocosta": [
    {
      "id": "rc-001",
      "displayName": "Radio Costa Comunitaria",
      "handle": "@RadioCosta",
      "initials": "RC",
      "avatarUrl": "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-12T16:00:00.000Z",
      "text": "Podcast especial sobre resiliencia costera. Invitamos a científicas y vecindarios para mapear refugios climáticos.",
      "stats": {
        "replies": 42,
        "retweets": 96,
        "likes": 540,
        "dislikes": 2,
        "views": 22800
      },
      "comments": []
    },
    {
      "id": "rc-002",
      "displayName": "Radio Costa Comunitaria",
      "handle": "@RadioCosta",
      "initials": "RC",
      "avatarUrl": "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T09:30:00.000Z",
      "text": "Abrimos micro abierto para coordinar transporte solidario hacia el festival comunitario. Envía tu disponibilidad.",
      "stats": {
        "replies": 18,
        "retweets": 41,
        "likes": 286,
        "dislikes": 1,
        "views": 6200
      },
      "comments": []
    }
  ],
  "@investigacionciudadana": [],
  "@culturaurbana": [],
  "@clima_directo": [],
  "@tecnofiles": [],
  "@datahub_energy": [],
  "@frentevecinal": []
};

export const USER_TIMELINES = Object.fromEntries(
  Object.entries(RAW_USER_TIMELINES).map(([handle, entries]) => [
    normalizeCanonicalHandle(handle),
    hydrateTimelineEntries(entries),
  ])
);
