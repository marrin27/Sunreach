import { profileRef } from "./profileRefs";

export const SEARCH_PEOPLE_BLUEPRINTS = [
  {
    ...profileRef("@AlbaNovoa"),
    role: "Editora en Horizonte Diario",
    bio: "Curadora de historias emergentes y responsable del boletín matutino.",
  },
  {
    ...profileRef("@RescarzaTV"),
    role: "Corresponsal en Ruta Internacional",
    bio: "Cubre cumbres globales con foco en verificación y contexto regional.",
  },
  {
    ...profileRef("@InesOviedo_"),
    role: "Reportera de campo en Red Andina",
    bio: "Relata transformaciones urbanas con enfoque en derechos ciudadanos.",
  },
  {
    ...profileRef("@tllarena"),
    role: "Productor ejecutivo en Señal Local",
    bio: "Coordina enlaces en directo y la verificación audiovisual en redacciones.",
  },
  {
    ...profileRef("@LauraSantiso"),
    role: "Analista de datos en Radar Público",
    bio: "Traduciendo datasets gubernamentales en historias aptas para el público.",
  },
]
