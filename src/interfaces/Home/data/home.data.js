import { hydrateProfileEntry } from "../../../shared/data/repositories/profileRepository";

const CURRENT_USER_BASE = {
  displayName: "Redacción 24/7",
  handle: "@tu_redaccion",
  initials: "TU",
};

export const CURRENT_USER = {
  ...CURRENT_USER_BASE,
  ...hydrateProfileEntry(CURRENT_USER_BASE),
};

const HOME_SOURCES_BASE = [
  {
    id: "bilbao-vigilante",
    displayName: "Alerta Ciudadana Bilbao",
    handle: "@BilbaoVigilante",
    initials: "AB",
    avatarUrl:
      "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=200&q=80",
    description:
      "Red vecinal que coordina reportes de seguridad, clima y movilidad para barrios del Gran Bilbao.",
  },
  {
    id: "sevilla-mueve",
    displayName: "Movilidad Sevilla",
    handle: "@SevillaMueve",
    initials: "MS",
    avatarUrl:
      "https://images.unsplash.com/photo-1536148935331-408321065b18?auto=format&fit=crop&w=200&q=80",
    description:
      "Equipo ciudadano que cruza datos de transporte, bici y peatón para anticipar incidencias y rutas inclusivas.",
  },
  {
    id: "radio-costa",
    displayName: "Radio Costa Comunitaria",
    handle: "@RadioCosta",
    initials: "RC",
    avatarUrl:
      "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=200&q=80",
    description:
      "Emisora cooperativa que enlaza a vecindarios costeros con alertas climáticas, culturales y solidarias.",
  },
];

export const HOME_SOURCES = HOME_SOURCES_BASE.map((source) => ({
  ...source,
  ...hydrateProfileEntry(source),
}));
