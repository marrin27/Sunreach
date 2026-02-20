export const FEED_REFACTOR_ACCEPTANCE_CRITERIA = [
  "El archivo orquestador solo coordina estado, callbacks y composición de partes; no contiene bloques profundos de renderizado repetitivo.",
  "Cada bloque visual principal se ubica en parts/ (cabecera, cuerpo, metadatos, footer, composer, navegación de media y tabs).",
  "La lógica de estado derivado y efectos de scroll/interacción vive en hooks/ co-localizados con la vista.",
  "Las utilidades reutilizables de formateo o normalización viven en shared/ para reutilizarse entre FeedDetailPanel, FeedItemComments y OpinionDetailPanel.",
  "Los futuros cambios en paneles de detalle deben extender parts/hooks/shared existentes en lugar de volver a insertar renderizado monolítico en el orquestador.",
];
