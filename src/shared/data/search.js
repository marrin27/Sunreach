// Datos compartidos para construir las sugerencias y resultados del buscador.
// Centralizar la información garantiza que tanto la vista de Explorar como los
// buscadores situados en los paneles laterales muestren exactamente el mismo
// contenido y comportamiento.
export const SEARCH_SUGGESTION_QUICK_ACTIONS = [
  {
    id: "current-query",
    icon: "fa-magnifying-glass",
    labelTemplate: 'Buscar "{query}"',
    queryTemplate: "{query}",
  },
  {
    id: "hashtag-query",
    icon: "fa-hashtag",
    labelTemplate: "#{query}",
    queryTemplate: "#{query}",
  },
  {
    id: "profile-query",
    icon: "fa-user",
    labelTemplate: "Personas que coinciden con {query}",
    queryTemplate: "{query}",
  },
];

// Colección de perfiles empleados tanto en los resultados como en las
// sugerencias contextuales del buscador global.
export const SEARCH_PEOPLE_RESULTS = [
  {
    id: "alba-novoa",
    name: "Alba Novoa",
    handle: "@AlbaNovoa",
    role: "Editora en Horizonte Diario",
    bio: "Curadora de historias emergentes y responsable del boletín matutino.",
  },
  {
    id: "raul-escarza",
    name: "Raúl Escarza",
    handle: "@RescarzaTV",
    role: "Corresponsal en Ruta Internacional",
    bio: "Cubre cumbres globales con foco en verificación y contexto regional.",
  },
  {
    id: "ines-oviedo",
    name: "Inés Oviedo",
    handle: "@InesOviedo_",
    role: "Reportera de campo en Red Andina",
    bio: "Relata transformaciones urbanas con enfoque en derechos ciudadanos.",
  },
  {
    id: "tomas-llarena",
    name: "Tomás Llarena",
    handle: "@tllarena",
    role: "Productor ejecutivo en Señal Local",
    bio: "Coordina enlaces en directo y la verificación audiovisual en redacciones.",
  },
  {
    id: "laura-santiso",
    name: "Laura Santiso",
    handle: "@LauraSantiso",
    role: "Analista de datos en Radar Público",
    bio: "Traduciendo datasets gubernamentales en historias aptas para el público.",
  },
];

// Subconjunto de perfiles utilizado para poblar el listado de sugerencias del
// buscador. Se replica la lógica de la vista de Explorar para conservar la
// consistencia visual y funcional entre interfaces.
export const SEARCH_SUGGESTION_PROFILES = SEARCH_PEOPLE_RESULTS.slice(0, 4);
