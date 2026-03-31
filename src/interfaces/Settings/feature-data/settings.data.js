import { getExploreParaTiTopTrends } from "../../../shared/repositories/exploreRepository";
import { LISTS_FEATURED_SOURCES } from "../../../shared/repositories/listRepository";

export const SETTINGS_MENU = [
  { id: "account", label: "Cuenta", icon: "fa-regular fa-user" },
  { id: "privacy", label: "Privacidad y seguridad", icon: "fa-solid fa-lock" },
  { id: "notifications", label: "Notificaciones", icon: "fa-regular fa-bell" },
  { id: "content", label: "Contenido y medios", icon: "fa-regular fa-window-maximize" },
  { id: "appearance", label: "Aparencia", icon: "fa-solid fa-desktop" },
  { id: "accessibility", label: "Accesibilidad", icon: "fa-solid fa-universal-access" },
  { id: "languages", label: "Idiomas", icon: "fa-solid fa-language" },
  { id: "help", label: "Ayuda", icon: "fa-regular fa-circle-question" },
  { id: "about", label: "Acerca de", icon: "fa-regular fa-message" },
];

export const SETTINGS_BY_SECTION = {
  account: [
    { id: "private-profile", label: "Perfil privado", type: "toggle", defaultValue: false },
    { id: "activity-status", label: "Mostrar estado de actividad", type: "toggle", defaultValue: true },
  ],
  privacy: [
    { id: "two-factor-auth", label: "Autenticación en dos pasos", type: "toggle", defaultValue: true },
    { id: "content-visibility", label: "Quién puede responder tus news", type: "select", defaultValue: "followers", options: [
      { id: "everyone", label: "Todos" },
      { id: "followers", label: "Solo seguidores" },
      { id: "nobody", label: "Nadie" },
    ] },
  ],
  notifications: [
    { id: "mentions-notifications", label: "Menciones", type: "toggle", defaultValue: true },
    { id: "digest-frequency", label: "Resumen diario", type: "select", defaultValue: "daily", options: [
      { id: "off", label: "Desactivado" },
      { id: "daily", label: "Una vez al día" },
      { id: "twice", label: "Dos veces al día" },
    ] },
  ],
  content: [
    { id: "autoplay-video", label: "Reproducción automática de video", type: "toggle", defaultValue: false },
    { id: "sensitive-media", label: "Mostrar contenido sensible", type: "toggle", defaultValue: false },
  ],
  appearance: [
    { id: "theme", label: "Tema", type: "select", defaultValue: "system", options: [
      { id: "system", label: "Seguir sistema" },
      { id: "light", label: "Claro" },
      { id: "dark", label: "Oscuro" },
    ] },
    { id: "compact-mode", label: "Modo compacto", type: "toggle", defaultValue: false },
  ],
  accessibility: [
    { id: "reduce-motion", label: "Reducir movimiento", type: "toggle", defaultValue: false },
    { id: "high-contrast", label: "Contraste alto", type: "toggle", defaultValue: false },
  ],
  languages: [
    { id: "interface-language", label: "Idioma de la interfaz de usuario", type: "select", defaultValue: "es", options: [
      { id: "es", label: "Español" },
      { id: "en", label: "English" },
      { id: "fr", label: "Français" },
    ] },
    { id: "translation-preferences", label: "Preferencias de traducción", type: "drilldown", defaultValue: null },
  ],
  help: [
    { id: "help-center", label: "Centro de ayuda", type: "select", defaultValue: "general", options: [
      { id: "general", label: "General" },
      { id: "account", label: "Cuenta" },
      { id: "security", label: "Seguridad" },
    ] },
  ],
  about: [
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
