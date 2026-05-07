/**
 * Canonical profile records keyed by handle.
 *
 * Every mock identity should originate here before being projected into
 * timelines, lists, notifications, search, or recommendations.
 *
 * @type {Record<string, Object>}
 */
export const PROFILE_CORE_DATASET = {
  "@tu_redaccion": {
    "id": "tu_redaccion",
    "displayName": "Redacción 24/7",
    "handle": "@tu_redaccion",
    "initials": "TU",
    "avatarUrl": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
    "isVerified": false,
    "avatarColor": "#2563eb",
    "coverImage": "https://images.unsplash.com/photo-1521737604893-ef8e8f0a6c1a?auto=format&fit=crop&w=1200&q=80",
    "coverAlt": "Sala de redacción nocturna con monitores encendidos y periodistas coordinando la escaleta.",
    "bio": "Redacción colaborativa enfocada en coordinar coberturas ciudadanas y verificación de última hora en el área metropolitana.",
    "location": "Madrid · Centro",
    "website": "noticias247.local/directos",
    "email": "contacto@noticias247.local",
    "joined": "Se unió en mayo de 2012",
    "stats": {
      "following": 402,
      "followers": 78200,
      "news": 2154,
      "highlights": 33
    },
    "reputation": 92,
    "highlights": [
      "Coordinación de voluntariado para las elecciones municipales 2023",
      "Premio Laboratorio de Periodismo Ciudadano"
    ],
    "tags": [
      "Guardias verificadas",
      "Alertas urbanas",
      "Coberturas ciudadanas"
    ]
  },
  "@agenciaglobal": {
    "id": "agenciaglobal",
    "displayName": "Agencia Global",
    "handle": "@agenciaglobal",
    "initials": "AG",
    "avatarUrl": "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
    "isVerified": true,
    "avatarColor": "#2563eb",
    "coverImage": "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=1200&q=80",
    "coverAlt": "Redacción con pantallas encendidas mostrando gráficas y mapas en directo.",
    "bio": "Periodismo colaborativo en tiempo real. Cobertura especial de cumbres, alertas urbanas y verificaciones en directo.",
    "location": "Bruselas · Madrid",
    "website": "agenciaglobal.media/directos",
    "email": "contacto@agenciaglobal.media",
    "joined": "Unida en marzo de 2014",
    "stats": {
      "following": 812,
      "followers": 125400,
      "news": 3402,
      "highlights": 56
    },
    "reputation": 108,
    "highlights": [
      "Ganadora del premio Redacciones Conectadas 2023",
      "Enlace permanente con 28 corresponsales ciudadanos",
      "Alertas verificadas en menos de 8 minutos"
    ],
    "tags": [
      "Coberturas globales",
      "Verificación",
      "Redes colaborativas"
    ]
  },
  "@radardeportivo": {
    "id": "radardeportivo",
    "displayName": "Radar Deportivo",
    "handle": "@radardeportivo",
    "initials": "RD",
    "avatarUrl": "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
    "isVerified": true,
    "avatarColor": "#ea580c",
    "coverImage": "https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=1200&q=80",
    "coverAlt": "Vista aérea de un circuito urbano iluminado al atardecer.",
    "bio": "Seguimiento minuto a minuto de automovilismo y competiciones híbridas. Telemetría traducida a historias que se entienden.",
    "location": "Austin · Londres",
    "website": "radardeportivo.live/telemetria",
    "joined": "Se unió en julio de 2016",
    "stats": {
      "following": 423,
      "followers": 98200,
      "news": 2860,
      "highlights": 41
    },
    "reputation": 78,
    "highlights": [
      "Cobertura premiada del Gran Premio de Singapur 2023",
      "Podcast semanal de ingeniería aplicada al deporte"
    ]
  },
  "@bilbaovigilante": {
    "id": "bilbao-vigilante",
    "displayName": "Alerta Ciudadana Bilbao",
    "handle": "@BilbaoVigilante",
    "initials": "AB",
    "avatarUrl": "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=200&q=80",
    "isVerified": false,
    "avatarColor": "#2563eb",
    "coverImage": "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80",
    "coverAlt": "Vista panorámica de Bilbao con cielo nublado y alertas en panel comunitario.",
    "bio": "Red vecinal que coordina reportes de seguridad, clima y movilidad para barrios del Gran Bilbao.",
    "location": "Bilbao · Deusto",
    "website": "alertabilbao.org",
    "joined": "Se unió en febrero de 2018",
    "stats": {
      "following": 188,
      "followers": 21400,
      "news": 1234,
      "highlights": 12
    },
    "reputation": 64,
    "highlights": [
      "Sistema comunitario de alertas cruzadas con Metro Bilbao",
      "Canal de emergencias vecinales con respuesta media de 6 minutos"
    ],
    "tags": [
      "Movilidad urbana",
      "Alertas climáticas",
      "Redes de apoyo"
    ]
  },
  "@sevillamueve": {
    "id": "sevilla-mueve",
    "displayName": "Movilidad Sevilla",
    "handle": "@SevillaMueve",
    "initials": "MS",
    "avatarUrl": "https://images.unsplash.com/photo-1536148935331-408321065b18?auto=format&fit=crop&w=200&q=80",
    "isVerified": false,
    "avatarColor": "#f97316",
    "coverImage": "https://images.unsplash.com/photo-1449157291145-7efd050a4d0e?auto=format&fit=crop&w=1200&q=80",
    "coverAlt": "Tranvía de Sevilla al atardecer pasando por una avenida arbolada.",
    "bio": "Equipo ciudadano que cruza datos de transporte, bici y peatón para anticipar incidencias y rutas inclusivas.",
    "location": "Sevilla · Nervión",
    "website": "sevillamueve.coop",
    "joined": "Se unió en septiembre de 2019",
    "stats": {
      "following": 164,
      "followers": 15600,
      "news": 842,
      "highlights": 18
    },
    "reputation": 83,
    "highlights": [
      "Mapa accesible premiado por la Junta de Andalucía",
      "Red de informantes ciudadanos en 11 distritos"
    ],
    "tags": [
      "Movilidad urbana",
      "Datos abiertos",
      "Accesibilidad"
    ]
  },
  "@radiocosta": {
    "id": "radio-costa",
    "displayName": "Radio Costa Comunitaria",
    "handle": "@RadioCosta",
    "initials": "RC",
    "avatarUrl": "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=200&q=80",
    "isVerified": false,
    "avatarColor": "#10b981",
    "coverImage": "https://images.unsplash.com/photo-1526481280695-3c46973b56c6?auto=format&fit=crop&w=1200&q=80",
    "coverAlt": "Estudio de radio comunitaria con micrófonos encendidos frente a una ventana con vistas al mar.",
    "bio": "Emisora cooperativa que enlaza a vecindarios costeros con alertas climáticas, culturales y solidarias.",
    "location": "A Coruña · Orzán",
    "website": "radiocosta.cc",
    "joined": "Se unió en noviembre de 2015",
    "stats": {
      "following": 238,
      "followers": 36500,
      "news": 1680,
      "highlights": 27
    },
    "reputation": 88,
    "highlights": [
      "Cadena solidaria frente al temporal Hortensia",
      "Mapa interactivo de refugios climáticos comunitarios"
    ],
    "tags": [
      "Alertas marítimas",
      "Redes de apoyo",
      "Voluntariado costero"
    ]
  },
  "@investigacionciudadana": {
    "id": "investigacion-ciudadana",
    "displayName": "Investigación Ciudadana",
    "handle": "@investigacionciudadana",
    "initials": "IC",
    "avatarUrl": null,
    "isVerified": false,
    "avatarColor": "#0ea5e9",
    "coverImage": "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80",
    "coverAlt": "Mesa de investigación con documentos abiertos y ordenador portátil.",
    "bio": "Equipo de reportajes colaborativos que cruza datos públicos y testimonios vecinales.",
    "location": "Madrid · Centro",
    "website": "investigacionciudadana.org",
    "joined": "Se unió en febrero de 2016",
    "stats": {
      "following": 312,
      "followers": 58400,
      "news": 1420,
      "highlights": 22
    },
    "highlights": [
      "Especial vivienda turística 2024",
      "Base de datos abierta de alquileres municipales"
    ]
  },
  "@culturaurbana": {
    "id": "cultura-urbana",
    "displayName": "Cultura Urbana",
    "handle": "@culturaurbana",
    "initials": "CU",
    "avatarUrl": null,
    "isVerified": false,
    "avatarColor": "#f97316",
    "coverImage": "https://images.unsplash.com/photo-1464375117522-1311d6a5b81f?auto=format&fit=crop&w=1200&q=80",
    "coverAlt": "Escenario urbano con luces de concierto al atardecer.",
    "bio": "Agenda cultural con foco en festivales, música independiente y activaciones de barrio.",
    "location": "Barcelona · Poblenou",
    "website": "culturaurbana.media",
    "joined": "Se unió en julio de 2017",
    "stats": {
      "following": 198,
      "followers": 42100,
      "news": 980,
      "highlights": 19
    },
    "highlights": [
      "Festival Sonidos del Barrio",
      "Guía de espacios comunitarios"
    ]
  },
  "@clima_directo": {
    "id": "clima-directo",
    "displayName": "Clima en Directo",
    "handle": "@clima_directo",
    "initials": "CD",
    "avatarUrl": null,
    "isVerified": false,
    "avatarColor": "#38bdf8",
    "coverImage": "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1200&q=80",
    "coverAlt": "Nubes de tormenta sobre una línea de costa.",
    "bio": "Seguimiento meteorológico en tiempo real con alertas coordinadas por regiones.",
    "location": "Galicia · A Coruña",
    "website": "climaendirecto.es",
    "joined": "Se unió en marzo de 2015",
    "stats": {
      "following": 154,
      "followers": 67200,
      "news": 2040,
      "highlights": 31
    },
    "highlights": [
      "Panel de alertas costeras",
      "Mapas de precipitaciones"
    ]
  },
  "@tecnofiles": {
    "id": "tecnofiles",
    "displayName": "TecnoFiles",
    "handle": "@tecnofiles",
    "initials": "TF",
    "avatarUrl": null,
    "isVerified": false,
    "avatarColor": "#6366f1",
    "coverImage": "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    "coverAlt": "Placa base con componentes electrónicos y luces azules.",
    "bio": "Cobertura de tecnología aplicada a medios, IA responsable y seguridad digital.",
    "location": "Valencia · Benimaclet",
    "website": "tecnofiles.news",
    "joined": "Se unió en agosto de 2018",
    "stats": {
      "following": 287,
      "followers": 45800,
      "news": 1290,
      "highlights": 17
    },
    "highlights": [
      "Etiquetado IA en redes",
      "Guías de ciberseguridad pública"
    ]
  },
  "@datahub_energy": {
    "id": "datahub-energy",
    "displayName": "DataHub Energy",
    "handle": "@datahub_energy",
    "initials": "DE",
    "avatarUrl": null,
    "isVerified": false,
    "avatarColor": "#22c55e",
    "coverImage": "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80",
    "coverAlt": "Gráficas energéticas proyectadas en una pared.",
    "bio": "Analítica energética y visualizaciones para seguimiento de precios y consumo.",
    "location": "Bilbao · Abando",
    "website": "datahub.energy",
    "joined": "Se unió en enero de 2019",
    "stats": {
      "following": 96,
      "followers": 18800,
      "news": 640,
      "highlights": 11
    },
    "highlights": [
      "Dashboard de consumo europeo"
    ]
  },
  "@frentevecinal": {
    "id": "frente-vecinal",
    "displayName": "Frente Vecinal",
    "handle": "@frentevecinal",
    "initials": "FV",
    "avatarUrl": null,
    "isVerified": false,
    "avatarColor": "#facc15",
    "coverImage": "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80",
    "coverAlt": "Asamblea vecinal en un centro comunitario.",
    "bio": "Colectivo vecinal que coordina alertas barriales y seguimiento de servicios públicos.",
    "location": "Sevilla · Triana",
    "website": "frentevecinal.org",
    "joined": "Se unió en septiembre de 2014",
    "stats": {
      "following": 204,
      "followers": 35200,
      "news": 1120,
      "highlights": 15
    },
    "highlights": [
      "Asambleas abiertas semanales"
    ]
  }
};
