import { getExploreParaTiTopTrends } from "../../../shared/repositories/exploreRepository";
import { LISTS_FEATURED_SOURCES } from "../../../shared/repositories/listRepository";

export const SETTINGS_SECTIONS = [
  {
    id: "cuenta",
    title: "Cuenta",
    description: "Gestiona tu perfil público y la visibilidad de tu actividad.",
    items: [
      {
        id: "private-profile",
        label: "Perfil privado",
        hint: "Solo tus seguidores aprobados pueden ver tu actividad completa.",
        type: "toggle",
        defaultValue: false,
      },
      {
        id: "activity-status",
        label: "Mostrar estado de actividad",
        hint: "Permite que tus seguidores vean cuándo estás activa en la app.",
        type: "toggle",
        defaultValue: true,
      },
    ],
  },
  {
    id: "notificaciones",
    title: "Notificaciones",
    description: "Define qué alertas recibes y con qué prioridad.",
    items: [
      {
        id: "mentions-notifications",
        label: "Menciones",
        hint: "Recibe avisos cuando alguien te mencione en una news o comentario.",
        type: "toggle",
        defaultValue: true,
      },
      {
        id: "digest-frequency",
        label: "Resumen diario",
        hint: "Frecuencia del resumen automático de actividad relevante.",
        type: "select",
        defaultValue: "daily",
        options: [
          { id: "off", label: "Desactivado" },
          { id: "daily", label: "Una vez al día" },
          { id: "twice", label: "Dos veces al día" },
        ],
      },
    ],
  },
  {
    id: "contenido",
    title: "Contenido",
    description: "Ajusta cómo se ordenan y reproducen los contenidos en tu inicio.",
    items: [
      {
        id: "autoplay-video",
        label: "Reproducción automática de video",
        hint: "Reproduce videos automáticamente cuando aparecen en pantalla.",
        type: "toggle",
        defaultValue: false,
      },
      {
        id: "default-feed",
        label: "Feed predeterminado",
        hint: "Sección que se mostrará al abrir Inicio.",
        type: "select",
        defaultValue: "following",
        options: [
          { id: "following", label: "Siguiendo" },
          { id: "foros", label: "Foros" },
        ],
      },
    ],
  },
];

export const SETTINGS_TRENDS = getExploreParaTiTopTrends();
export const SETTINGS_FEATURED_SOURCES = LISTS_FEATURED_SOURCES;
