/**
 * Attachment fixtures keyed by canonical news id.
 *
 * @type {Record<string|number, Object>}
 */
export const NEWS_ATTACHMENTS_BY_ID = {
  "1": {
    "media": [],
    "links": [
      {
        "url": "https://www.iea.org/reports/world-energy-outlook-2023",
        "title": "World Energy Outlook 2023",
        "image": "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1600&q=80",
        "imageAlt": "Panel solar con cielo al atardecer.",
        "siteName": "iea.org"
      }
    ]
  },
  "2": {
    "media": [
      {
        "id": "2-img-1",
        "type": "image",
        "url": "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=1600&q=80",
        "alt": "Monoplaza en pista nocturna"
      },
      {
        "id": "2-img-2",
        "type": "image",
        "url": "https://images.unsplash.com/photo-1518458028785-8fbcd101ebb9?auto=format&fit=crop&w=1600&q=80",
        "alt": "Detalle técnico de alerón de Fórmula 1"
      }
    ],
    "links": []
  },
  "3": {
    "media": [],
    "links": [
      {
        "url": "https://www.ine.es/prensa/cp_vivienda_2024.pdf",
        "title": "Informe de vivienda urbana 2024",
        "image": "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1600&q=80",
        "imageAlt": "Mesa de trabajo con mapas urbanos y reportes.",
        "siteName": "ine.es"
      }
    ]
  },
  "7": {
    "media": [
      {
        "id": "7-video-1",
        "type": "video",
        "url": "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
      },
      {
        "id": "7-img-1",
        "type": "image",
        "url": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80",
        "alt": "Periodistas revisando cintas en sala de edición"
      }
    ],
    "links": []
  }
};
