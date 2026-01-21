import { getProfileByHandle, hydrateProfileEntry } from "../../shared/data/profiles";

export const notificationsTabs = [
  { id: "todos", label: "Todos" },
  { id: "suscripciones", label: "Suscripciones" },
  { id: "respuestas", label: "Respuestas" },
  { id: "menciones", label: "Menciones" },
  { id: "comunidades", label: "Comunidades" },
];

const notificationsRaw = [
  {
    id: "notif-001",
    type: "suscripciones",
    handle: "@agenciaglobal",
    postedAt: "2024-10-18T09:52:00.000Z",
    summary: "Publicó una nueva actualización de cobertura en directo.",
    context:
      "Se activó el protocolo de verificación para el operativo nocturno y se abrió una sala colaborativa.",
    media:
      "https://images.unsplash.com/photo-1529070538774-1843cb3265df?auto=format&fit=crop&w=800&q=80",
    mediaAlt: "Pantallas de un estudio de noticias con mapas y alertas en tiempo real.",
  },
  {
    id: "notif-002",
    type: "suscripciones",
    handle: "@MovilidadHoy",
    postedAt: "2024-10-18T09:30:00.000Z",
    summary: "Compartió un nuevo reporte de tránsito con rutas alternativas.",
    context:
      "El mapa actualizado incluye cortes parciales y ventanas horarias para transporte público.",
  },
  {
    id: "notif-003",
    type: "suscripciones",
    handle: "@RadioCosta",
    postedAt: "2024-10-18T09:05:00.000Z",
    summary: "Anunció una transmisión especial desde la costa norte.",
    context:
      "Se habilitó un canal comunitario para reportes meteorológicos en tiempo real.",
    media:
      "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80",
    mediaAlt: "Vista aérea de una costa con nubes de tormenta sobre el mar.",
  },
  {
    id: "notif-004",
    type: "suscripciones",
    handle: "@SevillaMueve",
    postedAt: "2024-10-18T08:42:00.000Z",
    summary: "Publicó un resumen de movilidad con alertas de transporte.",
    context:
      "Se recomienda revisar los nuevos desvíos en la línea de autobuses metropolitanos.",
  },
  {
    id: "notif-005",
    type: "respuestas",
    handle: "@OperativoCentro",
    postedAt: "2024-10-18T08:18:00.000Z",
    summary: "Respondió a tu comentario sobre el cierre del centro.",
    excerpt:
      "Confirmamos que el corte se mantiene hasta las 23:00, con carriles habilitados cada 30 minutos.",
  },
  {
    id: "notif-006",
    type: "respuestas",
    handle: "@Alertaciudad",
    postedAt: "2024-10-18T08:02:00.000Z",
    summary: "Respondió a tu consulta sobre la alerta ambiental.",
    excerpt:
      "La recomendación de cerrar ventanas sigue vigente hasta el reporte de las 10:00.",
  },
  {
    id: "notif-007",
    type: "respuestas",
    handle: "@ObservaBarrio",
    postedAt: "2024-10-18T07:40:00.000Z",
    summary: "Respondió a tu comentario en un hilo vecinal.",
    excerpt:
      "Sumamos tu aviso en el tablero comunitario y lo enlazamos con el mapa de incidencias.",
  },
  {
    id: "notif-008",
    type: "respuestas",
    handle: "@GuardiaNorte",
    postedAt: "2024-10-18T07:12:00.000Z",
    summary: "Contestó tu mensaje sobre el operativo nocturno.",
    excerpt:
      "El despliegue ya está en marcha y tenemos un punto de reporte abierto cada dos cuadras.",
  },
  {
    id: "notif-009",
    type: "menciones",
    handle: "@Metropolitana24h",
    postedAt: "2024-10-18T06:58:00.000Z",
    summary: "Te mencionó en un repost sobre el plan de contingencia.",
    context:
      "Destacaron tu aporte para coordinar el relevo de guardias en la zona sur.",
  },
  {
    id: "notif-010",
    type: "menciones",
    handle: "@BarriosConecta",
    postedAt: "2024-10-18T06:35:00.000Z",
    summary: "Te etiquetó en un resumen de alertas comunitarias.",
    context:
      "Incluyeron tu reporte sobre cortes eléctricos para la guía barrial.",
    media:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80",
    mediaAlt: "Barrio residencial con luces encendidas al atardecer.",
  },
  {
    id: "notif-011",
    type: "menciones",
    handle: "@SaludMetro",
    postedAt: "2024-10-18T06:12:00.000Z",
    summary: "Te mencionó en una actualización sobre prevención sanitaria.",
    context:
      "Se compartieron tus recomendaciones sobre puntos de asistencia prioritarios.",
  },
  {
    id: "notif-012",
    type: "menciones",
    handle: "@RadioCosta",
    postedAt: "2024-10-18T05:58:00.000Z",
    summary: "Te mencionó en una cobertura especial sobre el clima costero.",
    context:
      "El equipo destacó tu aviso sobre la marea alta registrada de madrugada.",
  },
  {
    id: "notif-013",
    type: "comunidades",
    handle: "@SalaSituacion",
    postedAt: "2024-10-18T05:40:00.000Z",
    summary: "Nueva actualización en la comunidad Operativos Urbanos.",
    context:
      "Se publicó el calendario de guardias coordinadas para el fin de semana.",
  },
  {
    id: "notif-014",
    type: "comunidades",
    handle: "@MonitorCiudad",
    postedAt: "2024-10-18T05:20:00.000Z",
    summary: "Nuevo aviso en la comunidad Movilidad Abierta.",
    context:
      "Se habilitó un tablero de rutas accesibles con prioridad nocturna.",
  },
  {
    id: "notif-015",
    type: "comunidades",
    handle: "@GuardiaNorte",
    postedAt: "2024-10-18T04:54:00.000Z",
    summary: "Actualización en la comunidad Coordinación Vecinal.",
    context:
      "Se sumaron nuevos puntos de encuentro para relevos de seguridad barrial.",
  },
  {
    id: "notif-016",
    type: "comunidades",
    handle: "@Alertaciudad",
    postedAt: "2024-10-18T04:30:00.000Z",
    summary: "Mensaje fijado en la comunidad Alertas Ambientales.",
    context:
      "Recomiendan revisar los kits de emergencia por la alerta de tormentas.",
  },
  {
    id: "notif-017",
    type: "suscripciones",
    handle: "@MonitorCiudad",
    postedAt: "2024-10-18T04:08:00.000Z",
    summary: "Compartió un nuevo resumen de incidencias urbanas.",
    context:
      "Incluye reportes cruzados sobre cortes de agua y desvíos programados.",
  },
  {
    id: "notif-018",
    type: "respuestas",
    handle: "@MovilidadHoy",
    postedAt: "2024-10-18T03:45:00.000Z",
    summary: "Respondió a tu comentario sobre la ruta alternativa.",
    excerpt:
      "Sumamos tu sugerencia en el mapa y actualizamos la señalización digital.",
  },
  {
    id: "notif-019",
    type: "suscripciones",
    handle: "@Metropolitana24h",
    postedAt: "2024-10-18T03:22:00.000Z",
    summary: "Publicó una cobertura extendida sobre logística nocturna.",
    context:
      "Se añadieron puntos de descanso para equipos en terreno y canales de contacto.",
  },
  {
    id: "notif-020",
    type: "menciones",
    handle: "@OperativoCentro",
    postedAt: "2024-10-18T03:05:00.000Z",
    summary: "Te mencionó en un reporte de coordinación de cierres.",
    context:
      "Incluyeron tu checklist para habilitar carriles reversibles.",
  },
];

const hydrateNotification = (notification) => ({
  ...notification,
  ...hydrateProfileEntry(notification),
});

export const notificationsItems = notificationsRaw.map(hydrateNotification);

const notificationSourcesHandles = [
  "@agenciaglobal",
  "@RadioCosta",
  "@SevillaMueve",
  "@MonitorCiudad",
  "@SaludMetro",
];

export const notificationSources = notificationSourcesHandles
  .map((handle) => getProfileByHandle(handle))
  .filter(Boolean)
  .map((profile) => ({
    id: profile.id,
    displayName: profile.displayName,
    handle: profile.handle,
    initials: profile.initials,
    avatarUrl: profile.avatarUrl ?? null,
    avatarColor: profile.avatarColor,
    description: profile.bio,
  }));
