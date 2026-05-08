/**
 * Canonical mock news rows before comments and attachments are merged.
 *
 * @type {Array<Object>}
 */
export const NEWS_CORE_DATASET = [
  {
    "id": 1,
    "displayName": "Agencia Global",
    "handle": "@agenciaglobal",
    "initials": "AG",
    "avatarUrl": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
    "tone": "Última hora",
    "newsedAt": "2024-10-18T08:40:00.000Z",
    "text": "🚨 Actualización | La cumbre energética en Bruselas termina con un preacuerdo para limitar el precio del gas destinado a generación eléctrica. Los negociadores aseguran que habrá revisión trimestral y cláusula de emergencia para invierno.",
    "media": null,
    "stats": {
      "replies": 143,
      "retweets": 321,
      "likes": 1284,
      "dislikes": 37,
      "views": 98200
    },
    "pages": [
      {
        "id": "1-p1",
        "displayName": "Agencia Global",
        "handle": "@agenciaglobal",
        "initials": "AG",
        "avatarUrl": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        "tone": "Página",
        "newsedAt": "2024-10-18T08:43:00.000Z",
        "text": "Página 1 | Contexto adicional del acuerdo: el texto preliminar deja fuera a las plantas de respaldo y abre un tramo especial para importaciones críticas.",
        "media": "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80",
        "stats": {
          "replies": 0,
          "retweets": 0,
          "likes": 0,
          "dislikes": 0,
          "views": 1240
        },
        "comments": [],
        "attachments": {
          "media": [],
          "links": []
        }
      },
      {
        "id": "1-p2",
        "displayName": "Agencia Global",
        "handle": "@agenciaglobal",
        "initials": "AG",
        "avatarUrl": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        "tone": "Página",
        "newsedAt": "2024-10-18T08:47:00.000Z",
        "text": "Página 2 | Los negociadores señalan que el mecanismo se activará con un índice mixto y exige auditorías semestrales en producción.",
        "media": null,
        "stats": {
          "replies": 0,
          "retweets": 0,
          "likes": 0,
          "dislikes": 0,
          "views": 980
        },
        "comments": [],
        "attachments": {
          "media": [
            {
              "id": "1-p2-media-1",
              "type": "image",
              "url": "https://images.unsplash.com/photo-1451186859696-371d9477be93?auto=format&fit=crop&w=1400&q=80",
              "alt": "Mapa de flujo energético regional"
            }
          ],
          "links": []
        }
      },
      {
        "id": "1-p3",
        "displayName": "Agencia Global",
        "handle": "@agenciaglobal",
        "initials": "AG",
        "avatarUrl": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        "tone": "Página",
        "newsedAt": "2024-10-18T08:51:00.000Z",
        "text": "Página 3 | Fuentes diplomáticas anticipan que el documento final incluirá un anexo con el calendario de inversión en almacenamiento y metas por región.",
        "media": null,
        "stats": {
          "replies": 0,
          "retweets": 0,
          "likes": 0,
          "dislikes": 0,
          "views": 760
        },
        "comments": [],
        "attachments": {
          "media": [],
          "links": []
        }
      }
    ]
  },
  {
    "id": 2,
    "displayName": "Radar Deportivo",
    "handle": "@radardeportivo",
    "initials": "RD",
    "avatarUrl": "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
    "tone": "Deportes",
    "newsedAt": "2024-10-18T06:15:00.000Z",
    "text": "McLaren confirma que mantendrá la especificación aerodinámica de Singapur para Austin. Norris dijo en conferencia que prefieren sacrificar recta por estabilidad en curvas medias. El box ya prueba nuevo piso con sensores de presión.",
    "media": "https://images.unsplash.com/photo-1615309662473-4e7f1d7c1589?auto=format&fit=crop&w=1200&q=80",
    "stats": {
      "replies": 96,
      "retweets": 205,
      "likes": 1897,
      "dislikes": 22,
      "views": 154200
    }
  },
  {
    "id": 3,
    "displayName": "Investigación Ciudadana",
    "handle": "@investigacionciudadana",
    "initials": "IC",
    "tone": "Contexto",
    "newsedAt": "2024-10-18T02:45:00.000Z",
    "text": "Publicamos el especial sobre el negocio de la vivienda turística: 30 entrevistas, 12 bases de datos cruzadas y visualizaciones interactivas para entender cómo cambió el alquiler en el centro en cinco años.",
    "stats": {
      "replies": 211,
      "retweets": 512,
      "likes": 2784,
      "dislikes": 44,
      "views": 209300
    }
  },
  {
    "id": 4,
    "displayName": "Clima en Directo",
    "handle": "@clima_directo",
    "initials": "CD",
    "tone": "Tiempo real",
    "newsedAt": "2024-10-18T09:40:00.000Z",
    "text": "Radar actualizado: el frente frío deja precipitaciones intensas en Galicia y desplazará las tormentas hacia León durante la madrugada. Protección Civil pide evitar desplazamientos en carreteras secundarias.",
    "media": "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80",
    "stats": {
      "replies": 64,
      "retweets": 138,
      "likes": 932,
      "dislikes": 14,
      "views": 88400
    }
  },
  {
    "id": 5,
    "displayName": "TecnoFiles",
    "handle": "@tecnofiles",
    "initials": "TF",
    "tone": "Tecnología",
    "newsedAt": "2024-10-17T10:15:00.000Z",
    "text": "Meta adelantó en exclusiva que probará etiquetas obligatorias para contenidos generados por IA en Stories. El test inicial cubre 12 países y tendrá revisión en vivo con moderadores regionales.",
    "stats": {
      "replies": 178,
      "retweets": 402,
      "likes": 2190,
      "dislikes": 58,
      "views": 302500
    }
  },
  {
    "id": 6,
    "displayName": "Cultura Urbana",
    "handle": "@culturaurbana",
    "initials": "CU",
    "tone": "Cultura",
    "newsedAt": "2024-10-17T23:45:00.000Z",
    "text": "El festival Sonidos del Barrio suma a Trueno, Villano Antillano y Ana Tijoux para el cierre del domingo. Habrá streaming multicámara y acceso libre a archivo de sesiones anteriores.",
    "media": "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=1200&q=80",
    "stats": {
      "replies": 87,
      "retweets": 245,
      "likes": 1734,
      "dislikes": 19,
      "views": 133800
    }
  },
  {
    "id": 7,
    "displayName": "Agencia Global",
    "handle": "@agenciaglobal",
    "initials": "AG",
    "tone": "Cobertura",
    "newsedAt": "2024-10-18T04:03:00.000Z",
    "text": "Arrancamos pruebas de directos híbridos desde la sala de prensa central. Compartimos el montaje con operadores remotos y el feed limpio para sindicaciones locales.",
    "stats": {
      "replies": 68,
      "retweets": 152,
      "likes": 980,
      "dislikes": 11,
      "views": 76200
    }
  }
];
