import { getProfileByHandle } from "../../shared/data/profiles";

const FOROS_BASE = [
  {
    id: "foro-alertas-urbanas",
    title: "Alertas urbanas en tiempo real",
    description:
      "Red coordinada para reportar cortes de tráfico, incidencias vecinales y servicios esenciales en cada distrito.",
    bannerUrl:
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Panel luminoso de tráfico urbano durante la noche.",
    photoUrl:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=300&q=80",
    photoAlt: "Equipo colaborativo revisando alertas en una sala de redacción.",
    createdBy: "@tu_redaccion",
    memberCount: 2840,
    discussionCount: 68,
    tabs: ["para-ti", "nacional", "sociedad"],
    members: [
      { handle: "@tu_redaccion", role: "Coordinación" },
      { handle: "@BilbaoVigilante", role: "Verificación" },
      { handle: "@SevillaMueve", role: "Moderación" },
    ],
  },
  {
    id: "foro-economia-diaria",
    title: "Economía cotidiana y consumo",
    description:
      "Seguimiento compartido de precios, consumo responsable y cambios en tarifas energéticas que afectan al día a día.",
    bannerUrl:
      "https://images.unsplash.com/photo-1518459031867-a89b944bffe4?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Persona revisando gráficos económicos en una tableta.",
    photoUrl:
      "https://images.unsplash.com/photo-1521737604893-ef8e8f0a6c1a?auto=format&fit=crop&w=300&q=80",
    photoAlt: "Redacción analizando datos financieros en equipo.",
    createdBy: "@agenciaglobal",
    memberCount: 1920,
    discussionCount: 42,
    tabs: ["para-ti", "nacional"],
    members: [
      { handle: "@agenciaglobal", role: "Coordinación" },
      { handle: "@RadioCosta", role: "Datos" },
      { handle: "@tu_redaccion", role: "Moderación" },
    ],
  },
  {
    id: "foro-clima-alertas",
    title: "Clima extremo y emergencias",
    description:
      "Canal para alertas meteorológicas, rutas seguras y reportes de daños tras tormentas.",
    bannerUrl:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Nubes de tormenta sobre una ciudad costera.",
    photoUrl:
      "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=300&q=80",
    photoAlt: "Periodista revisando alertas meteorológicas en pantalla.",
    createdBy: "@RadioCosta",
    memberCount: 3210,
    discussionCount: 75,
    tabs: ["para-ti", "sociedad", "internacional"],
    members: [
      { handle: "@RadioCosta", role: "Coordinación" },
      { handle: "@tu_redaccion", role: "Verificación" },
      { handle: "@agenciaglobal", role: "Moderación" },
    ],
  },
  {
    id: "foro-movilidad-urbana",
    title: "Movilidad urbana y transporte",
    description:
      "Mesa abierta para analizar cambios en líneas de transporte, cortes y planes de movilidad sostenible.",
    bannerUrl:
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Cruce urbano con tráfico y señalización luminosa.",
    photoUrl:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=300&q=80",
    photoAlt: "Pantallas con mapas de transporte en una mesa de trabajo.",
    createdBy: "@SevillaMueve",
    memberCount: 1675,
    discussionCount: 39,
    tabs: ["nacional", "sociedad"],
    members: [
      { handle: "@SevillaMueve", role: "Coordinación" },
      { handle: "@BilbaoVigilante", role: "Verificación" },
      { handle: "@tu_redaccion", role: "Moderación" },
    ],
  },
  {
    id: "foro-internacional-escala",
    title: "Escala internacional",
    description:
      "Cobertura colaborativa de cumbres, acuerdos multilaterales y coyunturas que impactan en Europa.",
    bannerUrl:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Sala de conferencias con personas en una mesa redonda.",
    photoUrl:
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=300&q=80",
    photoAlt: "Periodistas revisando mapas internacionales en pantallas grandes.",
    createdBy: "@agenciaglobal",
    memberCount: 2450,
    discussionCount: 58,
    tabs: ["internacional"],
    members: [
      { handle: "@agenciaglobal", role: "Coordinación" },
      { handle: "@tu_redaccion", role: "Contexto" },
      { handle: "@RadioCosta", role: "Moderación" },
    ],
  },
  {
    id: "foro-barrios-seguros",
    title: "Barrios seguros",
    description:
      "Mapa colaborativo de incidencias, alertas de seguridad y rutas de apoyo vecinal.",
    bannerUrl:
      "https://images.unsplash.com/photo-1486308510493-aa64833637b9?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Mapa urbano iluminado sobre una mesa de trabajo.",
    photoUrl:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=300&q=80",
    photoAlt: "Personas coordinando un mapa comunitario.",
    createdBy: "@BilbaoVigilante",
    memberCount: 980,
    discussionCount: 21,
    tabs: ["sociedad", "nacional"],
    members: [
      { handle: "@BilbaoVigilante", role: "Coordinación" },
      { handle: "@SevillaMueve", role: "Moderación" },
      { handle: "@tu_redaccion", role: "Verificación" },
    ],
  },
  {
    id: "foro-cultura-local",
    title: "Cultura local y agendas",
    description:
      "Agenda compartida de festivales, exposiciones y encuentros culturales con verificación de horarios.",
    bannerUrl:
      "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Escenario con luces de evento cultural.",
    photoUrl:
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=300&q=80",
    photoAlt: "Equipo revisando la programación cultural en tabletas.",
    createdBy: "@RadioCosta",
    memberCount: 1265,
    discussionCount: 34,
    tabs: ["cultura"],
    members: [
      { handle: "@RadioCosta", role: "Coordinación" },
      { handle: "@agenciaglobal", role: "Moderación" },
      { handle: "@tu_redaccion", role: "Verificación" },
    ],
  },
  {
    id: "foro-deporte-comunidad",
    title: "Deporte comunitario",
    description:
      "Seguimiento de ligas locales, clubes de barrio y cobertura de eventos deportivos con participación ciudadana.",
    bannerUrl:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Campo deportivo iluminado al atardecer.",
    photoUrl:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=300&q=80",
    photoAlt: "Personas organizando cobertura deportiva en una sala de control.",
    createdBy: "@tu_redaccion",
    memberCount: 1540,
    discussionCount: 29,
    tabs: ["deportes"],
    members: [
      { handle: "@tu_redaccion", role: "Coordinación" },
      { handle: "@SevillaMueve", role: "Moderación" },
      { handle: "@BilbaoVigilante", role: "Verificación" },
    ],
  },
  {
    id: "foro-investigacion-publica",
    title: "Investigación pública",
    description:
      "Espacio para compartir hallazgos, documentos abiertos y procesos de verificación colaborativa.",
    bannerUrl:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Mesa con documentos y portátiles durante una investigación.",
    photoUrl:
      "https://images.unsplash.com/photo-1485217988980-11786ced9454?auto=format&fit=crop&w=300&q=80",
    photoAlt: "Equipo revisando informes impresos en una mesa.",
    createdBy: "@agenciaglobal",
    memberCount: 2110,
    discussionCount: 51,
    tabs: ["para-ti", "nacional"],
    members: [
      { handle: "@agenciaglobal", role: "Coordinación" },
      { handle: "@RadioCosta", role: "Documentación" },
      { handle: "@tu_redaccion", role: "Moderación" },
    ],
  },
  {
    id: "foro-vivienda-urbana",
    title: "Vivienda y ciudad",
    description:
      "Conversación sobre alquileres, vivienda pública y reportes de nuevas promociones urbanas.",
    bannerUrl:
      "https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Bloques de viviendas en un barrio urbano.",
    photoUrl:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=300&q=80",
    photoAlt: "Personas revisando planos urbanísticos.",
    createdBy: "@BilbaoVigilante",
    memberCount: 1435,
    discussionCount: 26,
    tabs: ["sociedad", "nacional"],
    members: [
      { handle: "@BilbaoVigilante", role: "Coordinación" },
      { handle: "@SevillaMueve", role: "Moderación" },
      { handle: "@tu_redaccion", role: "Verificación" },
    ],
  },
  {
    id: "foro-salud-publica",
    title: "Salud pública y bienestar",
    description:
      "Resumenes diarios de campañas, alertas sanitarias y recursos comunitarios verificados.",
    bannerUrl:
      "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Profesionales de salud en un pasillo hospitalario.",
    photoUrl:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=300&q=80",
    photoAlt: "Equipo sanitario revisando reportes.",
    createdBy: "@RadioCosta",
    memberCount: 1750,
    discussionCount: 33,
    tabs: ["sociedad"],
    members: [
      { handle: "@RadioCosta", role: "Coordinación" },
      { handle: "@agenciaglobal", role: "Moderación" },
      { handle: "@tu_redaccion", role: "Verificación" },
    ],
  },
  {
    id: "foro-innovacion-local",
    title: "Innovación local",
    description:
      "Buenas prácticas de innovación cívica, pilotos tecnológicos y laboratorios ciudadanos.",
    bannerUrl:
      "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Mesa con prototipos tecnológicos y portátiles.",
    photoUrl:
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=300&q=80",
    photoAlt: "Personas colaborando en un laboratorio ciudadano.",
    createdBy: "@tu_redaccion",
    memberCount: 1180,
    discussionCount: 19,
    tabs: ["cultura", "sociedad"],
    members: [
      { handle: "@tu_redaccion", role: "Coordinación" },
      { handle: "@agenciaglobal", role: "Mentoría" },
      { handle: "@RadioCosta", role: "Moderación" },
    ],
  },
  {
    id: "foro-deportes-elite",
    title: "Deportes de élite",
    description:
      "Cobertura cruzada de competiciones internacionales, análisis de rendimiento y agenda de partidos.",
    bannerUrl:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1400&q=80",
    bannerAlt: "Estadio iluminado durante una competición.",
    photoUrl:
      "https://images.unsplash.com/photo-1521737604893-ef8e8f0a6c1a?auto=format&fit=crop&w=300&q=80",
    photoAlt: "Analistas deportivos revisando estadísticas.",
    createdBy: "@agenciaglobal",
    memberCount: 2380,
    discussionCount: 47,
    tabs: ["deportes", "internacional"],
    members: [
      { handle: "@agenciaglobal", role: "Coordinación" },
      { handle: "@tu_redaccion", role: "Moderación" },
      { handle: "@BilbaoVigilante", role: "Verificación" },
    ],
  },
];

const FOROS_BY_TAB = {
  "para-ti": [
    "foro-alertas-urbanas",
    "foro-economia-diaria",
    "foro-clima-alertas",
    "foro-investigacion-publica",
    "foro-innovacion-local",
    "foro-deporte-comunidad",
  ],
  internacional: ["foro-internacional-escala", "foro-clima-alertas", "foro-deportes-elite"],
  nacional: [
    "foro-alertas-urbanas",
    "foro-economia-diaria",
    "foro-movilidad-urbana",
    "foro-barrios-seguros",
    "foro-vivienda-urbana",
    "foro-investigacion-publica",
  ],
  sociedad: [
    "foro-alertas-urbanas",
    "foro-clima-alertas",
    "foro-movilidad-urbana",
    "foro-barrios-seguros",
    "foro-vivienda-urbana",
    "foro-salud-publica",
    "foro-innovacion-local",
  ],
  cultura: ["foro-cultura-local", "foro-innovacion-local"],
  deportes: ["foro-deporte-comunidad", "foro-deportes-elite"],
};

const hydrateForumMember = (member) => {
  const profile = getProfileByHandle(member.handle);
  return {
    ...member,
    profile,
  };
};

const hydrateForum = (forum) => {
  const createdByProfile = getProfileByHandle(forum.createdBy);
  return {
    ...forum,
    createdBy: createdByProfile,
    members: forum.members.map(hydrateForumMember),
  };
};

const FOROS_INDEX = new Map(FOROS_BASE.map((forum) => [forum.id, hydrateForum(forum)]));

export const FOROS_FEATURED_SOURCES = [
  "@tu_redaccion",
  "@agenciaglobal",
  "@BilbaoVigilante",
  "@SevillaMueve",
  "@RadioCosta",
]
  .map((handle) => getProfileByHandle(handle))
  .filter(Boolean)
  .map((profile) => ({
    id: profile.id,
    displayName: profile.displayName,
    handle: profile.handle,
    initials: profile.initials,
    description: profile.bio,
    avatarUrl: profile.avatarUrl,
    avatarColor: profile.avatarColor,
  }));

export const getForosForTab = (tabId) => {
  const orderedIds = FOROS_BY_TAB[tabId] ?? [];
  if (orderedIds.length) {
    return orderedIds.map((id) => FOROS_INDEX.get(id)).filter(Boolean);
  }

  return Array.from(FOROS_INDEX.values());
};
