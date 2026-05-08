/**
 * Comment fixtures keyed by canonical news id.
 *
 * @type {Record<string|number, Array<Object>>}
 */
export const NEWS_COMMENTS_BY_ID = {
  "1": [
    {
      "id": "1-1",
      "displayName": "Lara Campos",
      "handle": "@laracampos",
      "initials": "LC",
      "avatarUrl": "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T08:53:00.000Z",
      "text": "Ojo al dato: el borrador incluye objetivos vinculantes de eficiencia. Esto puede cambiar el plan de inversiones de las eléctricas en 2024.",
      "likes": 214,
      "dislikes": 4,
      "isVerified": true,
      "replies": [
        {
          "id": "1-1-1",
          "displayName": "DataHub Energy",
          "handle": "@datahub_energy",
          "initials": "DE",
          "avatarUrl": "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?auto=format&fit=crop&w=200&q=80",
          "newsedAt": "2024-10-18T09:01:00.000Z",
          "text": "Estamos actualizando la hoja de cálculo en vivo con el detalle de consumo previsto por país.",
          "likes": 61,
          "dislikes": 1
        },
        {
          "id": "1-1-2",
          "displayName": "María Grid",
          "handle": "@maria_grid",
          "initials": "MG",
          "avatarUrl": "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=200&q=80",
          "newsedAt": "2024-10-18T09:04:00.000Z",
          "text": "Las comercializadoras ya piden webinar urgente con la CNMC para saber cómo reportar el nuevo tope.",
          "likes": 43,
          "dislikes": 0
        },
        {
          "id": "1-1-3",
          "displayName": "Economía Pública",
          "handle": "@ec_publica",
          "initials": "EP",
          "avatarUrl": "https://images.unsplash.com/photo-1544723795-432537f65f03?auto=format&fit=crop&w=200&q=80",
          "newsedAt": "2024-10-18T09:06:00.000Z",
          "text": "Si fijan revisión trimestral habrá que reescribir todos los presupuestos autonómicos de energía.",
          "likes": 52,
          "dislikes": 2
        }
      ]
    },
    {
      "id": "1-2",
      "displayName": "Gabriel S.",
      "handle": "@gabrielstream",
      "initials": "GS",
      "avatarUrl": "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T09:07:00.000Z",
      "text": "¿Algún país se opuso? Porque si Alemania duda, esto no pasa del titular.",
      "likes": 131,
      "dislikes": 12,
      "replies": [
        {
          "id": "1-2-1",
          "displayName": "Analítica Bruselas",
          "handle": "@an_brussels",
          "initials": "AB",
          "avatarUrl": "https://images.unsplash.com/photo-1521119989659-a83eee488004?auto=format&fit=crop&w=200&q=80",
          "newsedAt": "2024-10-18T09:09:00.000Z",
          "text": "Polonia pidió salvaguarda para industrias intensivas. Alemania se sumó si hay auditoría semestral.",
          "likes": 38,
          "dislikes": 4
        },
        {
          "id": "1-2-2",
          "displayName": "Foro Energético",
          "handle": "@foro_ener",
          "initials": "FE",
          "avatarUrl": "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
          "newsedAt": "2024-10-18T09:12:00.000Z",
          "text": "Atentos al anexo tercero: fija cupo de importaciones LNG con prima especial hasta marzo.",
          "likes": 29,
          "dislikes": 3
        }
      ]
    },
    {
      "id": "1-3",
      "displayName": "Periodismo Sin Filtro",
      "handle": "@psinfiltro",
      "initials": "PF",
      "avatarUrl": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T09:16:00.000Z",
      "text": "El compromiso real será cuánto inviertan en infraestructura para almacenamiento. Seguimos el minuto a minuto.",
      "likes": 87,
      "dislikes": 3,
      "replies": [
        {
          "id": "1-3-1",
          "displayName": "Almacena Datos",
          "handle": "@almacena_datos",
          "initials": "AD",
          "avatarUrl": "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
          "newsedAt": "2024-10-18T09:20:00.000Z",
          "text": "El borrador fija 2.400 millones para depósitos subterráneos. Falta ver cómo lo financian.",
          "likes": 41,
          "dislikes": 1
        }
      ]
    },
    {
      "id": "1-d1",
      "displayName": "Nodo Verifica",
      "handle": "@nodoverifica",
      "initials": "NV",
      "avatarUrl": "https://images.unsplash.com/photo-1521119989659-a83eee488004?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T09:21:00.000Z",
      "text": "Cruce de datos con las actas preliminares muestra cifras distintas a las difundidas en la rueda de prensa.",
      "likes": 64,
      "dislikes": 1,
      "mode": "discursion",
      "intent": "refutar",
      "replies": [],
      "attachments": {
        "media": [
          {
            "id": "1-d1-media-1",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80",
            "alt": "Tabla de consumo energético comparado"
          }
        ],
        "links": []
      }
    },
    {
      "id": "1-d2",
      "displayName": "Economía Pública",
      "handle": "@ec_publica",
      "initials": "EP",
      "avatarUrl": "https://images.unsplash.com/photo-1544723795-432537f65f03?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T09:23:00.000Z",
      "text": "Resumen visual del precio tope por mercados mayoristas frente al consumo residencial en el último trimestre.",
      "likes": 41,
      "dislikes": 1,
      "mode": "discursion",
      "intent": "aclarar",
      "replies": [],
      "attachments": {
        "media": [
          {
            "id": "1-d2-media-1",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80",
            "alt": "Gráfico de tope del gas por país"
          },
          {
            "id": "1-d2-media-2",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?auto=format&fit=crop&w=1400&q=80",
            "alt": "Comparativa de consumo eléctrico semanal"
          }
        ],
        "links": []
      }
    }
  ],
  "2": [
    {
      "id": "2-1",
      "displayName": "Helena PitLane",
      "handle": "@helenapitlane",
      "initials": "HP",
      "avatarUrl": "https://images.unsplash.com/photo-1521119989659-a83eee488004?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T06:51:00.000Z",
      "text": "El nuevo piso reduce 0.18s por vuelta según telemetría interna. Van con todo para cerrar subcampeonato.",
      "likes": 256,
      "dislikes": 8,
      "replies": [
        {
          "id": "2-1-1",
          "displayName": "Tobias Analytics",
          "handle": "@tobiracing",
          "initials": "TA",
          "avatarUrl": "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=200&q=80",
          "newsedAt": "2024-10-18T07:03:00.000Z",
          "text": "Confirmado en la planilla FIA: sensor en eje trasero para estudiar degradación en stint largo.",
          "likes": 48,
          "dislikes": 0
        },
        {
          "id": "2-1-2",
          "displayName": "Boxes Latam",
          "handle": "@boxeslatam",
          "initials": "BL",
          "avatarUrl": "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
          "newsedAt": "2024-10-18T07:09:00.000Z",
          "text": "La telemetría filtrada muestra mejora de tracción en curva 11. McLaren lo probará en simulador nocturno.",
          "likes": 32,
          "dislikes": 1
        },
        {
          "id": "2-1-3",
          "displayName": "Ingeniera PitWall",
          "handle": "@pitwall_ing",
          "initials": "PI",
          "avatarUrl": "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
          "newsedAt": "2024-10-18T07:15:00.000Z",
          "text": "Atentos a los sensores de presión: si llueve en Austin tocará recalibrar el ala trasera.",
          "likes": 27,
          "dislikes": 2
        }
      ]
    },
    {
      "id": "2-2",
      "displayName": "Marcos L.",
      "handle": "@mlanewsa",
      "initials": "ML",
      "avatarUrl": "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T07:15:00.000Z",
      "text": "Ferrari probó algo similar en Monza y terminaron desmontándolo. O se adaptan rápido o pierden viernes entero.",
      "likes": 142,
      "dislikes": 17,
      "replies": [
        {
          "id": "2-2-1",
          "displayName": "Racing Data",
          "handle": "@racingdata",
          "initials": "RD",
          "avatarUrl": "https://images.unsplash.com/photo-1544723795-432537f65f03?auto=format&fit=crop&w=200&q=80",
          "newsedAt": "2024-10-18T07:21:00.000Z",
          "text": "La correlación túnel-pista fue 0.78 en Monza. Si McLaren clava Austin, Ferrari tendrá que copiar mapa.",
          "likes": 24,
          "dislikes": 3
        }
      ]
    },
    {
      "id": "2-3",
      "displayName": "Claudia Timing",
      "handle": "@ctiming",
      "initials": "CT",
      "newsedAt": "2024-10-18T07:45:00.000Z",
      "text": "Horner dijo en la radio que mirarán onboard de Norris para Qualy. Esto ya es guerra fría aerodinámica.",
      "likes": 119,
      "dislikes": 9,
      "replies": [
        {
          "id": "2-3-1",
          "displayName": "FanGarage",
          "handle": "@fangarage",
          "initials": "FG",
          "newsedAt": "2024-10-18T07:57:00.000Z",
          "text": "Checo también pidió cámara térmica. Quieren ver cómo gestiona McLaren el blistering.",
          "likes": 21,
          "dislikes": 2
        },
        {
          "id": "2-3-2",
          "displayName": "Laura Overcut",
          "handle": "@lauraovercut",
          "initials": "LO",
          "newsedAt": "2024-10-18T08:09:00.000Z",
          "text": "Si cae safety temprano, la estrategia de Norris es doble parada. Se filtró briefing interno.",
          "likes": 19,
          "dislikes": 1
        }
      ]
    },
    {
      "id": "2-d1",
      "displayName": "BoxData",
      "handle": "@boxdata",
      "initials": "BD",
      "avatarUrl": "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T08:03:00.000Z",
      "text": "Comparativa de cargas muestra que el nuevo piso gana velocidad media sin penalizar degradación en tanda larga.",
      "likes": 51,
      "dislikes": 2,
      "mode": "discursion",
      "intent": "aclarar",
      "replies": [],
      "attachments": {
        "media": [
          {
            "id": "2-d1-media-1",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1600&q=80",
            "alt": "Gráfico de rendimiento de monoplaza"
          }
        ],
        "links": []
      }
    },
    {
      "id": "2-d2",
      "displayName": "Analítica Bruselas",
      "handle": "@an_brussels",
      "initials": "AB",
      "avatarUrl": "https://images.unsplash.com/photo-1521119989659-a83eee488004?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T07:57:00.000Z",
      "text": "Datos de telemetría filtrada señalan pérdida de tracción al salir de curva 11 con el ala actual.",
      "likes": 36,
      "dislikes": 4,
      "mode": "discursion",
      "intent": "refutar",
      "replies": [],
      "attachments": {
        "media": [
          {
            "id": "2-d2-media-1",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1400&q=80",
            "alt": "Mapa de calor de telemetría en Austin"
          },
          {
            "id": "2-d2-media-2",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80&sat=-50",
            "alt": "Comparativa de trazadas en sector dos"
          }
        ],
        "links": []
      }
    }
  ],
  "3": [
    {
      "id": "3-1",
      "displayName": "Mapas Urbanos",
      "handle": "@mapasurbanos",
      "initials": "MU",
      "newsedAt": "2024-10-18T03:27:00.000Z",
      "text": "El mapa comparativo 2019 vs 2023 es brutal. Gracias por liberar los datos en CSV.",
      "likes": 401,
      "dislikes": 6,
      "replies": [
        {
          "id": "3-1-1",
          "displayName": "GeoLab",
          "handle": "@geolab_io",
          "initials": "GL",
          "newsedAt": "2024-10-18T03:45:00.000Z",
          "text": "Importamos las capas a QGIS y ya vemos correlación con licencias turísticas.",
          "likes": 58,
          "dislikes": 2
        }
      ]
    },
    {
      "id": "3-2",
      "displayName": "Irene Housing",
      "handle": "@irene_housing",
      "initials": "IH",
      "newsedAt": "2024-10-18T04:03:00.000Z",
      "text": "Ya tengo cita con inquilinos para comentar el reportaje. Las cifras por barrio explican por qué suben los desahucios.",
      "likes": 318,
      "dislikes": 11,
      "replies": [
        {
          "id": "3-2-1",
          "displayName": "Frente Vecinal",
          "handle": "@frentevecinal",
          "initials": "FV",
          "newsedAt": "2024-10-18T04:21:00.000Z",
          "text": "Vamos a usarlo en la asamblea del sábado. Gracias por el acceso anticipado.",
          "likes": 77,
          "dislikes": 2
        },
        {
          "id": "3-2-2",
          "displayName": "Observatorio Alquiler",
          "handle": "@obsalquiler",
          "initials": "OA",
          "newsedAt": "2024-10-18T04:33:00.000Z",
          "text": "El dataset incluye hipotecas por distrito. Eso permite cruzar con los desalojos de 2022.",
          "likes": 49,
          "dislikes": 1
        }
      ]
    },
    {
      "id": "3-3",
      "displayName": "Nuria Reporter",
      "handle": "@nuriReporter",
      "initials": "NR",
      "newsedAt": "2024-10-18T04:45:00.000Z",
      "text": "Dejen fijo el gráfico de inversión extranjera. Da contexto a la historia de Airbnb en Latinoamérica.",
      "likes": 195,
      "dislikes": 5,
      "replies": [
        {
          "id": "3-3-1",
          "displayName": "Datos Turismo",
          "handle": "@datos_turismo",
          "initials": "DT",
          "newsedAt": "2024-10-18T05:03:00.000Z",
          "text": "Les mandamos comparativa con Lisboa y Ciudad de México para complementar la historia.",
          "likes": 33,
          "dislikes": 0
        }
      ]
    },
    {
      "id": "3-d1",
      "displayName": "GeoLab",
      "handle": "@geolab_io",
      "initials": "GL",
      "newsedAt": "2024-10-18T05:09:00.000Z",
      "text": "Mapa de calor de licencias turísticas sobrepuestos al padrón. Incluye capas editables para contrastar.",
      "likes": 89,
      "dislikes": 2,
      "mode": "discursion",
      "intent": "aclarar",
      "replies": [],
      "attachments": {
        "media": [
          {
            "id": "3-d1-media-1",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1400&q=80",
            "alt": "Mapa de calor con licencias turísticas"
          },
          {
            "id": "3-d1-media-2",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1451186859696-371d9477be93?auto=format&fit=crop&w=1400&q=80",
            "alt": "Comparativa de barrios con más vivienda turística"
          }
        ],
        "links": []
      }
    },
    {
      "id": "3-d2",
      "displayName": "Frente Vecinal",
      "handle": "@frentevecinal",
      "initials": "FV",
      "newsedAt": "2024-10-18T05:21:00.000Z",
      "text": "En el dataset falta la serie histórica previa a 2017, así que contrastamos con registros municipales y cambian los totales.",
      "likes": 63,
      "dislikes": 7,
      "mode": "discursion",
      "intent": "refutar",
      "replies": [],
      "attachments": {
        "media": [
          {
            "id": "3-d2-media-1",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1483356256511-b48749959172?auto=format&fit=crop&w=1400&q=80",
            "alt": "Tabla comparativa de viviendas turísticas 2015-2023"
          }
        ],
        "links": []
      }
    }
  ],
  "4": [
    {
      "id": "4-1",
      "displayName": "Meteo Ourense",
      "handle": "@meteoourense",
      "initials": "MO",
      "newsedAt": "2024-10-18T09:47:00.000Z",
      "text": "Confirmamos ráfagas de 90 km/h en la estación del puerto. Subimos vídeo en breve.",
      "likes": 173,
      "dislikes": 3,
      "replies": [
        {
          "id": "4-1-1",
          "displayName": "Alertas Galicia",
          "handle": "@alertas_gal",
          "initials": "AG",
          "newsedAt": "2024-10-18T09:49:00.000Z",
          "text": "Protección Civil despliega generadores en A Gudiña. Aviso naranja hasta las 05:00.",
          "likes": 36,
          "dislikes": 1
        }
      ]
    },
    {
      "id": "4-2",
      "displayName": "Camila Tráfico",
      "handle": "@camilatrafic",
      "initials": "CT",
      "newsedAt": "2024-10-18T09:51:00.000Z",
      "text": "La A-52 ya tiene desvío preventivo. Eviten salir si no es imprescindible.",
      "likes": 142,
      "dislikes": 7,
      "replies": [
        {
          "id": "4-2-1",
          "displayName": "DGT Noroeste",
          "handle": "@dgt_noroeste",
          "initials": "DN",
          "newsedAt": "2024-10-18T09:53:00.000Z",
          "text": "Se habilita carril reversible entre Verín y Xinzo. Actualizaremos cada 30 minutos.",
          "likes": 28,
          "dislikes": 1
        }
      ]
    },
    {
      "id": "4-3",
      "displayName": "Edu Meteo",
      "handle": "@edumeteo",
      "initials": "EM",
      "newsedAt": "2024-10-18T09:55:00.000Z",
      "text": "Gracias por el radar en tiempo real. La celda llega a Ponferrada a las 23:40 según modelo WRF.",
      "likes": 121,
      "dislikes": 2,
      "replies": [
        {
          "id": "4-3-1",
          "displayName": "Radar Castilla",
          "handle": "@radarcastilla",
          "initials": "RC",
          "newsedAt": "2024-10-18T09:57:00.000Z",
          "text": "El modelo ICON coincide con WRF. Se espera granizo mediano en El Bierzo.",
          "likes": 23,
          "dislikes": 0
        },
        {
          "id": "4-3-2",
          "displayName": "Meteo Lugo",
          "handle": "@meteolugo",
          "initials": "ML",
          "newsedAt": "2024-10-18T09:59:00.000Z",
          "text": "Nuestra estación marca 12 litros en 20 minutos. Alerta en comarcas interiores.",
          "likes": 19,
          "dislikes": 0
        }
      ]
    },
    {
      "id": "4-d1",
      "displayName": "Radar Castilla",
      "handle": "@radarcastilla",
      "initials": "RC",
      "newsedAt": "2024-10-18T10:00:00.000Z",
      "text": "Secuencia del radar mostrando la celda que cruza el Bierzo. Incluimos acumulado previsto y ráfagas.",
      "likes": 54,
      "dislikes": 1,
      "mode": "discursion",
      "intent": "aclarar",
      "replies": [],
      "attachments": {
        "media": [
          {
            "id": "4-d1-media-1",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1476611338391-6f395a0ebc71?auto=format&fit=crop&w=1400&q=80",
            "alt": "Mapa de radar con acumulados previstos"
          },
          {
            "id": "4-d1-media-2",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1400&q=80",
            "alt": "Ráfagas de viento en el frente frío"
          }
        ],
        "links": []
      }
    },
    {
      "id": "4-d2",
      "displayName": "Alertas Galicia",
      "handle": "@alertas_gal",
      "initials": "AG",
      "newsedAt": "2024-10-18T10:03:00.000Z",
      "text": "El modelo AROME rebaja la intensidad en Lugo; el aviso rojo no aplica al interior según últimos pases.",
      "likes": 37,
      "dislikes": 5,
      "mode": "discursion",
      "intent": "refutar",
      "replies": [],
      "attachments": {
        "media": [
          {
            "id": "4-d2-media-1",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1502303756782-975c768d6563?auto=format&fit=crop&w=1400&q=80",
            "alt": "Salida modelo AROME sobre Galicia"
          }
        ],
        "links": []
      }
    }
  ],
  "5": [
    {
      "id": "5-1",
      "displayName": "Noelia Codes",
      "handle": "@noeliacodes",
      "initials": "NC",
      "newsedAt": "2024-10-17T15:15:00.000Z",
      "text": "Esto obliga a TikTok a mover ficha en disclosure. Revisen la letra pequeña: penalización si ocultas procedencia.",
      "likes": 267,
      "dislikes": 15,
      "isVerified": true,
      "replies": [
        {
          "id": "5-1-1",
          "displayName": "LegalTech Now",
          "handle": "@legaltechnow",
          "initials": "LN",
          "newsedAt": "2024-10-17T15:33:00.000Z",
          "text": "El contrato piloto obliga a etiquetar antes de las 24 horas o se suspende la cuenta publicitaria.",
          "likes": 46,
          "dislikes": 2
        }
      ]
    },
    {
      "id": "5-2",
      "displayName": "Streaming Insider",
      "handle": "@streaming_ins",
      "initials": "SI",
      "newsedAt": "2024-10-17T15:51:00.000Z",
      "text": "Las agencias ya piden dashboard compartido para revisar cuántas piezas detectó la IA. Buen paso.",
      "likes": 189,
      "dislikes": 9,
      "replies": [
        {
          "id": "5-2-1",
          "displayName": "MarTech Club",
          "handle": "@martech_club",
          "initials": "MC",
          "newsedAt": "2024-10-17T16:09:00.000Z",
          "text": "Meta incluirá alerta push para creativos cuando el clasificador marque una historia como IA.",
          "likes": 28,
          "dislikes": 1
        }
      ]
    },
    {
      "id": "5-3",
      "displayName": "Javi Moderador",
      "handle": "@javier_mod",
      "initials": "JM",
      "newsedAt": "2024-10-17T16:21:00.000Z",
      "text": "Trabajo en el piloto. El etiquetado se añade en menos de 45 segundos tras subir la historia.",
      "likes": 165,
      "dislikes": 6,
      "replies": [
        {
          "id": "5-3-1",
          "displayName": "IA Policies",
          "handle": "@iapolicies",
          "initials": "IP",
          "newsedAt": "2024-10-17T16:45:00.000Z",
          "text": "¿Aplicará también a reels patrocinados? El documento interno lo deja en manos del anunciante.",
          "likes": 24,
          "dislikes": 2
        }
      ]
    },
    {
      "id": "5-d1",
      "displayName": "LegalTech Now",
      "handle": "@legaltechnow",
      "initials": "LN",
      "newsedAt": "2024-10-17T16:51:00.000Z",
      "text": "Publicamos captura del contrato piloto donde se detalla el campo obligatorio para marcar IA.",
      "likes": 72,
      "dislikes": 3,
      "mode": "discursion",
      "intent": "aclarar",
      "replies": [],
      "attachments": {
        "media": [
          {
            "id": "5-d1-media-1",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1400&q=80",
            "alt": "Captura de contrato piloto de etiquetado IA"
          },
          {
            "id": "5-d1-media-2",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1400&q=80",
            "alt": "Detalle de cláusulas de disclosure"
          }
        ],
        "links": []
      }
    },
    {
      "id": "5-d2",
      "displayName": "IA Policies",
      "handle": "@iapolicies",
      "initials": "IP",
      "newsedAt": "2024-10-17T17:03:00.000Z",
      "text": "El documento interno contradice el tiempo de 45 segundos: en pruebas tardó casi 3 minutos.",
      "likes": 58,
      "dislikes": 6,
      "mode": "discursion",
      "intent": "refutar",
      "replies": [],
      "attachments": {
        "media": [
          {
            "id": "5-d2-media-1",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1200&q=80&sat=-20",
            "alt": "Captura de cronómetro del flujo de etiquetado"
          }
        ],
        "links": []
      }
    }
  ],
  "6": [
    {
      "id": "6-1",
      "displayName": "Agenda Indie",
      "handle": "@agenda_indie",
      "initials": "AI",
      "newsedAt": "2024-10-18T00:27:00.000Z",
      "text": "Se agotan los abonos de domingo. El streaming será vía app municipal y YouTube simultáneo.",
      "likes": 203,
      "dislikes": 5,
      "replies": [
        {
          "id": "6-1-1",
          "displayName": "Ticket Radar",
          "handle": "@ticketradar",
          "initials": "TR",
          "newsedAt": "2024-10-18T00:45:00.000Z",
          "text": "Confirman segunda tanda de entradas el viernes a las 10:00. Venta sólo online.",
          "likes": 31,
          "dislikes": 1
        }
      ]
    },
    {
      "id": "6-2",
      "displayName": "Lupe en Vivo",
      "handle": "@lupeenvivo",
      "initials": "LV",
      "newsedAt": "2024-10-18T01:09:00.000Z",
      "text": "Necesitamos mapa de escenarios. ¿Lo publican mañana?",
      "likes": 118,
      "dislikes": 7,
      "replies": [
        {
          "id": "6-2-1",
          "displayName": "Cultura Joven",
          "handle": "@culturajoven",
          "initials": "CJ",
          "newsedAt": "2024-10-18T01:21:00.000Z",
          "text": "El área de prensa dijo que suben PDF interactivo con accesos y horarios nocturnos.",
          "likes": 22,
          "dislikes": 1
        },
        {
          "id": "6-2-2",
          "displayName": "Mapa Festival",
          "handle": "@mapafestival",
          "initials": "MF",
          "newsedAt": "2024-10-18T01:27:00.000Z",
          "text": "Preparando versión en Google Maps con rutas accesibles. La compartimos en unas horas.",
          "likes": 18,
          "dislikes": 0
        }
      ]
    },
    {
      "id": "6-3",
      "displayName": "Santiago Crew",
      "handle": "@santiagocrew",
      "initials": "SC",
      "newsedAt": "2024-10-18T01:33:00.000Z",
      "text": "El documental del año pasado quedó libre en Vimeo. Buenísima decisión sumar archivo.",
      "likes": 149,
      "dislikes": 6,
      "replies": [
        {
          "id": "6-3-1",
          "displayName": "Archivo Sonidos",
          "handle": "@archivosonidos",
          "initials": "AS",
          "newsedAt": "2024-10-18T01:51:00.000Z",
          "text": "Estamos remasterizando los shows de Trueno de 2022. Van a quedar en 4K.",
          "likes": 26,
          "dislikes": 1
        }
      ]
    },
    {
      "id": "6-d1",
      "displayName": "Mapa Festival",
      "handle": "@mapafestival",
      "initials": "MF",
      "newsedAt": "2024-10-18T01:45:00.000Z",
      "text": "Aquí va el plano interactivo con accesos, baños y puntos accesibles. Incluimos miniatura para cada escenario.",
      "likes": 84,
      "dislikes": 2,
      "mode": "discursion",
      "intent": "aclarar",
      "replies": [],
      "attachments": {
        "media": [
          {
            "id": "6-d1-media-1",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1523419400524-21184e9b30d8?auto=format&fit=crop&w=1400&q=80",
            "alt": "Plano general del festival"
          },
          {
            "id": "6-d1-media-2",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1400&q=80",
            "alt": "Detalle de escenarios y accesos"
          }
        ],
        "links": []
      }
    },
    {
      "id": "6-d2",
      "displayName": "Agenda Indie",
      "handle": "@agenda_indie",
      "initials": "AI",
      "newsedAt": "2024-10-18T01:57:00.000Z",
      "text": "El PDF oficial no incluye los showcases de medianoche. Añadimos captura del cronograma que envió producción.",
      "likes": 57,
      "dislikes": 5,
      "mode": "discursion",
      "intent": "refutar",
      "replies": [],
      "attachments": {
        "media": [
          {
            "id": "6-d2-media-1",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1519304754480-3f6f3f6a6519?auto=format&fit=crop&w=1400&q=80",
            "alt": "Cronograma alternativo con showcases"
          }
        ],
        "links": []
      }
    }
  ],
  "7": [
    {
      "id": "7-1",
      "displayName": "Radio Costa Comunitaria",
      "handle": "@RadioCosta",
      "initials": "RC",
      "avatarUrl": "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T04:21:00.000Z",
      "text": "Confirmen si en el feed limpio va incluido el audio de sala o solo la mezcla de comentaristas.",
      "likes": 42,
      "dislikes": 1,
      "replies": [
        {
          "id": "7-1-1",
          "displayName": "Agencia Global",
          "handle": "@agenciaglobal",
          "initials": "AG",
          "avatarUrl": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
          "newsedAt": "2024-10-18T04:27:00.000Z",
          "text": "Enviamos dos pistas: la mezcla internacional y el ambiente de sala independiente.",
          "likes": 33,
          "dislikes": 0
        },
        {
          "id": "7-1-2",
          "displayName": "Lara Campos",
          "handle": "@laracampos",
          "initials": "LC",
          "avatarUrl": "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
          "newsedAt": "2024-10-18T04:33:00.000Z",
          "text": "¿Podéis incluir metadata de idioma en el canal de descripción? Facilita a las radios locales.",
          "likes": 21,
          "dislikes": 0
        }
      ]
    },
    {
      "id": "7-2",
      "displayName": "Movilidad Sevilla",
      "handle": "@SevillaMueve",
      "initials": "MS",
      "avatarUrl": "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T04:39:00.000Z",
      "text": "En el plano cenital se ven tres focos con parpadeo. ¿Es deliberado o un fallo del dimmer?",
      "likes": 18,
      "dislikes": 2,
      "replies": [
        {
          "id": "7-2-1",
          "displayName": "Agencia Global",
          "handle": "@agenciaglobal",
          "initials": "AG",
          "avatarUrl": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
          "newsedAt": "2024-10-18T04:45:00.000Z",
          "text": "Era una prueba de balance. Ajustamos a 24fps para evitar flicker en emisión.",
          "likes": 15,
          "dislikes": 1
        }
      ]
    },
    {
      "id": "7-3",
      "displayName": "Analítica Bruselas",
      "handle": "@an_brussels",
      "initials": "AB",
      "avatarUrl": "https://images.unsplash.com/photo-1521119989659-a83eee488004?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T04:51:00.000Z",
      "text": "Gracias por compartir el bruto. Vamos a sincronizar subtítulos en francés y neerlandés.",
      "likes": 27,
      "dislikes": 0,
      "replies": [
        {
          "id": "7-3-1",
          "displayName": "DataHub Energy",
          "handle": "@datahub_energy",
          "initials": "DE",
          "avatarUrl": "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?auto=format&fit=crop&w=200&q=80",
          "newsedAt": "2024-10-18T05:03:00.000Z",
          "text": "Subimos guía de marcas de tiempo en el drive compartido para facilitar el autogenerado.",
          "likes": 13,
          "dislikes": 0
        }
      ]
    },
    {
      "id": "7-4",
      "displayName": "Foro Energético",
      "handle": "@foro_ener",
      "initials": "FE",
      "avatarUrl": "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T05:06:00.000Z",
      "text": "¿Podéis fijar un marcador en el minuto 02:10 donde arranca la intervención del portavoz?",
      "likes": 19,
      "dislikes": 0,
      "replies": []
    },
    {
      "id": "7-5",
      "displayName": "Archivo Sonidos",
      "handle": "@archivosonidos",
      "initials": "AS",
      "avatarUrl": "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T05:15:00.000Z",
      "text": "Si mantenéis la claqueta en plano inicial, podemos alinear los stems de inmediato.",
      "likes": 24,
      "dislikes": 1,
      "replies": [
        {
          "id": "7-5-1",
          "displayName": "Agencia Global",
          "handle": "@agenciaglobal",
          "initials": "AG",
          "avatarUrl": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
          "newsedAt": "2024-10-18T05:21:00.000Z",
          "text": "La mantenemos fija en los tres bloques y añadimos texto de referencia.",
          "likes": 16,
          "dislikes": 0
        }
      ]
    },
    {
      "id": "7-6",
      "displayName": "Periodismo Sin Filtro",
      "handle": "@psinfiltro",
      "initials": "PF",
      "avatarUrl": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T05:24:00.000Z",
      "text": "En el modo con comentarios se ve perfecta la señal, gracias. Dejamos marcadores de los mejores momentos.",
      "likes": 31,
      "dislikes": 2,
      "replies": []
    },
    {
      "id": "7-d1",
      "displayName": "Radio Costa Comunitaria",
      "handle": "@RadioCosta",
      "initials": "RC",
      "avatarUrl": "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T05:33:00.000Z",
      "text": "Compartimos captura del feed limpio con doble pista y timecodes para sindicaciones.",
      "likes": 44,
      "dislikes": 1,
      "mode": "discursion",
      "intent": "aclarar",
      "replies": [],
      "attachments": {
        "media": [
          {
            "id": "7-d1-media-1",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1400&q=80",
            "alt": "Captura del feed limpio con timecodes"
          },
          {
            "id": "7-d1-media-2",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1400&q=80",
            "alt": "Detalle de pistas de audio del directo"
          }
        ],
        "links": []
      }
    },
    {
      "id": "7-d2",
      "displayName": "Movilidad Sevilla",
      "handle": "@SevillaMueve",
      "initials": "MS",
      "avatarUrl": "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=200&q=80",
      "newsedAt": "2024-10-18T05:39:00.000Z",
      "text": "Los focos siguen parpadeando en el plano cenital. Compartimos fotograma que lo muestra.",
      "likes": 28,
      "dislikes": 4,
      "mode": "discursion",
      "intent": "refutar",
      "replies": [],
      "attachments": {
        "media": [
          {
            "id": "7-d2-media-1",
            "type": "image",
            "url": "https://images.unsplash.com/photo-1433838552652-f9a46b332c40?auto=format&fit=crop&w=1400&q=80",
            "alt": "Fotograma con parpadeo en focos"
          }
        ],
        "links": []
      }
    }
  ]
};
