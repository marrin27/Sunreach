/**
 * Comment blueprints for standard/debate opinion fixtures.
 *
 * @type {Array<Object>}
 */
export const OPINION_COMMENT_BLUEPRINTS = [
  {
    "id": "comment-1",
    "text": "Podemos agregar un canal dedicado para consolidar evidencias y evitar duplicidades. Propongo etiquetar cada aporte con la fuente principal.",
    "newsedAt": "2024-10-07T09:10:00.000Z",
    "likes": 18,
    "dislikes": 1,
    "positionId": "a-favor",
    "attachments": {
      "media": [
        {
          "url": "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=900&q=80",
          "alt": "Cruce urbano con semáforos encendidos."
        },
        {
          "url": "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80",
          "alt": "Grifo de agua con gotas en primer plano."
        }
      ]
    },
    "replies": [
      {
        "id": "reply-1",
        "text": "De acuerdo, podríamos empezar con un formulario único y un protocolo rápido de validación antes de publicar.",
        "newsedAt": "2024-10-07T10:02:00.000Z",
        "likes": 6,
        "dislikes": 0,
        "positionId": "a-favor",
        "attachments": {
          "links": [
            {
              "url": "https://www.itu.int/en/ITU-D/Emergency-Telecommunications",
              "title": "Protocolos de coordinación en emergencias",
              "image": "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=900&q=80",
              "imageAlt": "Persona revisando informes en una mesa de trabajo.",
              "siteName": "itu.int"
            }
          ]
        },
        "replies": [],
        "handle": "@tu_redaccion"
      }
    ],
    "handle": "@agenciaglobal"
  },
  {
    "id": "comment-2",
    "text": "Necesitamos priorizar zonas con mayor densidad y definir responsables por turno para evitar huecos.",
    "newsedAt": "2024-10-06T18:25:00.000Z",
    "likes": 9,
    "dislikes": 0,
    "positionId": "en-contra",
    "attachments": {
      "links": [
        {
          "url": "https://www.who.int/health-topics/emergencies",
          "title": "Gestión de emergencias urbanas",
          "image": "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=900&q=80",
          "imageAlt": "Equipo coordinando respuestas en una sala de crisis.",
          "siteName": "who.int"
        }
      ]
    },
    "replies": [],
    "handle": "@RadioCosta"
  },
  {
    "id": "comment-3",
    "text": "Si acordamos un checklist mínimo, podemos reducir falsas alarmas sin frenar reportes urgentes.",
    "newsedAt": "2024-10-05T07:15:00.000Z",
    "likes": 12,
    "dislikes": 2,
    "positionId": "neutral",
    "attachments": {
      "media": [
        {
          "url": "https://images.unsplash.com/photo-1486308510493-aa64833637b9?auto=format&fit=crop&w=900&q=80",
          "alt": "Mapa urbano con marcadores de incidencia."
        },
        {
          "url": "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=900&q=80",
          "alt": "Escenario con luces de evento cultural."
        },
        {
          "url": "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=900&q=80",
          "alt": "Campo deportivo iluminado al atardecer."
        },
        {
          "url": "https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=900&q=80",
          "alt": "Bloques de viviendas en un barrio urbano."
        }
      ]
    },
    "replies": [
      {
        "id": "reply-2",
        "text": "Me apunto a redactar el primer borrador del checklist con ejemplos reales.",
        "newsedAt": "2024-10-05T08:00:00.000Z",
        "likes": 4,
        "dislikes": 0,
        "positionId": "neutral",
        "attachments": {
          "media": [
            {
              "url": "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80",
              "alt": "Mesa con documentos durante una investigación."
            }
          ]
        },
        "replies": [],
        "handle": "@SevillaMueve"
      }
    ],
    "handle": "@BilbaoVigilante"
  }
];

/**
 * Comment blueprints for poll opinion fixtures.
 *
 * @type {Array<Object>}
 */
export const POLL_COMMENT_BLUEPRINTS = [
  {
    "id": "comment-1",
    "text": "Yo votaría por mantener el resumen diario, porque ayuda a consolidar lo urgente.",
    "newsedAt": "2024-10-08T09:10:00.000Z",
    "likes": 14,
    "dislikes": 1,
    "replies": [],
    "handle": "@SevillaMueve"
  },
  {
    "id": "comment-2",
    "text": "Me inclino por la opción semanal, así podemos validar mejor los datos antes de publicar.",
    "newsedAt": "2024-10-08T08:30:00.000Z",
    "likes": 9,
    "dislikes": 0,
    "replies": [],
    "handle": "@BilbaoVigilante"
  },
  {
    "id": "comment-3",
    "text": "La opción mixta permitiría reaccionar rápido sin saturar a la audiencia.",
    "newsedAt": "2024-10-08T07:55:00.000Z",
    "likes": 6,
    "dislikes": 0,
    "replies": [],
    "handle": "@RadioCosta"
  }
];

/**
 * Question/comment blueprints for AMA opinion fixtures.
 *
 * @type {Array<Object>}
 */
export const AMA_COMMENT_BLUEPRINTS = [
  {
    "id": "question-1",
    "text": "¿Qué protocolo vas a usar para validar reportes en tiempo real sin duplicar alertas?",
    "newsedAt": "2024-10-09T08:20:00.000Z",
    "likes": 26,
    "dislikes": 1,
    "replies": [],
    "handle": "@agenciaglobal"
  },
  {
    "id": "question-2",
    "text": "¿Cómo coordinarás los turnos nocturnos cuando haya incidencias simultáneas?",
    "newsedAt": "2024-10-09T08:42:00.000Z",
    "likes": 18,
    "dislikes": 0,
    "replies": [],
    "handle": "@SevillaMueve"
  },
  {
    "id": "question-3",
    "text": "¿Puedes compartir un ejemplo de flujo ideal para publicar una alerta verificada?",
    "newsedAt": "2024-10-09T09:05:00.000Z",
    "likes": 32,
    "dislikes": 2,
    "replies": [],
    "handle": "@RadioCosta"
  },
  {
    "id": "question-4",
    "text": "¿Qué herramientas recomiendas para mapear fuentes locales sin perder calidad?",
    "newsedAt": "2024-10-09T09:15:00.000Z",
    "likes": 14,
    "dislikes": 1,
    "replies": [],
    "handle": "@BilbaoVigilante"
  }
];
