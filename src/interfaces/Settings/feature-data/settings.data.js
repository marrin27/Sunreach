import { getExploreParaTiTopTrends } from "../../../shared/repositories/exploreRepository";
import { LISTS_FEATURED_SOURCES } from "../../../shared/repositories/listRepository";

export const SETTINGS_MENU = [
  { id: "cuenta", label: "Cuenta", icon: "fa-regular fa-user" },
  { id: "privacidad", label: "Privacidad y seguridad", icon: "fa-solid fa-lock" },
  { id: "notificaciones", label: "Notificaciones", icon: "fa-regular fa-bell" },
  { id: "contenido", label: "Contenido y medios", icon: "fa-regular fa-window-maximize" },
  { id: "apariencia", label: "Aparencia", icon: "fa-solid fa-desktop" },
  { id: "accesibilidad", label: "Accesibilidad", icon: "fa-solid fa-universal-access" },
  { id: "idiomas", label: "Idiomas", icon: "fa-solid fa-language" },
  { id: "ayuda", label: "Ayuda", icon: "fa-regular fa-circle-question" },
  { id: "acerca", label: "Acerca de", icon: "fa-regular fa-message" },
];

export const SETTINGS_BY_SECTION = {
  cuenta: [
    { id: "private-profile", label: "Perfil privado", type: "toggle", defaultValue: false },
    { id: "activity-status", label: "Mostrar estado de actividad", type: "toggle", defaultValue: true },
  ],
  privacidad: [
    { id: "two-factor-auth", label: "Autenticación en dos pasos", type: "toggle", defaultValue: true },
    { id: "content-visibility", label: "Quién puede responder tus news", type: "select", defaultValue: "followers", options: [
      { id: "everyone", label: "Todos" },
      { id: "followers", label: "Solo seguidores" },
      { id: "nobody", label: "Nadie" },
    ] },
  ],
  notificaciones: [
    { id: "mentions-notifications", label: "Menciones", type: "toggle", defaultValue: true },
    { id: "digest-frequency", label: "Resumen diario", type: "select", defaultValue: "daily", options: [
      { id: "off", label: "Desactivado" },
      { id: "daily", label: "Una vez al día" },
      { id: "twice", label: "Dos veces al día" },
    ] },
  ],
  contenido: [
    { id: "autoplay-video", label: "Reproducción automática de video", type: "toggle", defaultValue: false },
    { id: "sensitive-media", label: "Mostrar contenido sensible", type: "toggle", defaultValue: false },
  ],
  apariencia: [
    { id: "theme", label: "Tema", type: "select", defaultValue: "system", options: [
      { id: "system", label: "Seguir sistema" },
      { id: "light", label: "Claro" },
      { id: "dark", label: "Oscuro" },
    ] },
    { id: "compact-mode", label: "Modo compacto", type: "toggle", defaultValue: false },
  ],
  accesibilidad: [
    { id: "reduce-motion", label: "Reducir movimiento", type: "toggle", defaultValue: false },
    { id: "high-contrast", label: "Contraste alto", type: "toggle", defaultValue: false },
  ],
  idiomas: [
    { id: "interface-language", label: "Idioma de la interfaz de usuario", type: "select", defaultValue: "es", options: [
      { id: "es", label: "Español" },
      { id: "en", label: "English" },
      { id: "fr", label: "Français" },
    ] },
    { id: "translation-preferences", label: "Preferencias de traducción", type: "drilldown", defaultValue: null },
  ],
  ayuda: [
    { id: "help-center", label: "Centro de ayuda", type: "select", defaultValue: "general", options: [
      { id: "general", label: "General" },
      { id: "account", label: "Cuenta" },
      { id: "security", label: "Seguridad" },
    ] },
  ],
  acerca: [
    { id: "app-version", label: "Versión de la app", type: "static", value: "Noticias 24/7 · v1.0.0" },
  ],
};

export const SETTINGS_DRILLDOWN = {
  "translation-preferences": {
    id: "translation-preferences",
    title: "Preferencias de traducción",
    controls: [
      {
        id: "auto-translate",
        label: "Traducir automáticamente contenido en otros idiomas",
        type: "toggle",
        defaultValue: true,
      },
      {
        id: "preferred-language",
        label: "Idioma preferido para traducciones",
        type: "select",
        defaultValue: "es",
        options: [
          { id: "es", label: "Español" },
          { id: "en", label: "English" },
          { id: "fr", label: "Français" },
        ],
      },
    ],
  },
};

export const SETTINGS_TRENDS = getExploreParaTiTopTrends();
export const SETTINGS_FEATURED_SOURCES = LISTS_FEATURED_SOURCES;
