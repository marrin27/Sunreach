// Colección estática empleada por la vista de "Siguiendo" para simular los
// medios a los que la persona usuaria está suscrita actualmente y mantener la
// coherencia con el resto de la aplicación.
export const FOLLOWING_CHANNELS = [
  {
    id: "agenciaglobal",
    displayName: "Agencia Global",
    handle: "@agenciaglobal",
    subscriberCountLabel: "125 k redactoras conectadas",
    description:
      "Cobertura en tiempo real de alertas internacionales con énfasis en verificación ciudadana y coordinación con corresponsales comunitarios.",
    activityLabel: "Cobertura abierta · actualizado hace 15 min",
    focusAreas: ["Alertas urbanas", "Verificación en vivo", "Cumbres ciudadanas"],
    initials: "AG",
    avatarColor: "#1d4ed8",
  },
  {
    id: "alerta-bilbao",
    displayName: "Alerta Ciudadana Bilbao",
    handle: "@BilbaoVigilante",
    subscriberCountLabel: "58 k vecinas coordinadas",
    description:
      "Red vecinal que coordina avisos de movilidad, incidencias climáticas y acciones solidarias en la ría y los barrios del Gran Bilbao.",
    activityLabel: "Reportes vecinales · última actualización hace 12 min",
    focusAreas: ["Movilidad urbana", "Alertas climáticas", "Redes de apoyo"],
    initials: "AB",
    avatarColor: "#16a34a",
  },
  {
    id: "radio-costa",
    displayName: "Radio Costa Comunitaria",
    handle: "@RadioCosta",
    subscriberCountLabel: "31 k oyentes registrados",
    description:
      "Emisora colaborativa que coordina cadenas solidarias, monitorea mareas y amplifica historias de comunidades costeras.",
    activityLabel: "Magazine local · directo cada tarde",
    focusAreas: ["Cadenas solidarias", "Monitor de mareas", "Cultura comunitaria"],
    initials: "RC",
    avatarColor: "#f97316",
  },
  {
    id: "movilidad-sevilla",
    displayName: "Movilidad Sevilla",
    handle: "@SevillaMueve",
    subscriberCountLabel: "44 k aportes diarios",
    description:
      "Centro de control ciudadano para transporte público, alternativas de movilidad y avisos de eventos masivos en Andalucía.",
    activityLabel: "Panel de incidencias · revisado hace 5 min",
    focusAreas: ["Transporte público", "Cierres programados", "Eventos masivos"],
    initials: "MS",
    avatarColor: "#0ea5e9",
  },
];

// Tendencias informativas relacionadas con los intereses de los medios que se están siguiendo.
export const FOLLOWING_TRENDS = [
  {
    id: "protocolos-lluvia",
    context: "Coordinación",
    topic: "Protocolos de lluvia intensa",
    meta: "Equipos de 12 ciudades conectados",
  },
  {
    id: "corresponsales-barrio",
    context: "Reportes locales",
    topic: "Corresponsales de barrio",
    meta: "Agenda compartida para esta semana",
  },
  {
    id: "transporte-solidario",
    context: "Movilidad",
    topic: "Transporte solidario nocturno",
    meta: "Mapa actualizado hace 20 min",
  },
];

// Fuentes sugeridas que complementan los medios que ya se siguen.
export const FOLLOWING_SUGGESTIONS = [
  {
    id: "laracampos",
    displayName: "Lara Campos",
    handle: "@laracampos",
    reason: "Coordina análisis de datos climáticos para coberturas ciudadanas",
    initials: "LC",
    avatarColor: "#8b5cf6",
  },
  {
    id: "datosmarcos",
    displayName: "Marcos Datos",
    handle: "@datosmarcos",
    reason: "Comparte tableros abiertos con métricas de movilidad",
    initials: "MD",
    avatarColor: "#ec4899",
  },
  {
    id: "an_brussels",
    displayName: "Analítica Bruselas",
    handle: "@an_brussels",
    reason: "Publica alertas verificadas de instituciones europeas",
    initials: "AB",
    avatarColor: "#22d3ee",
  },
];
