import { getCanonicalNewsEntities } from "../repositories/feedEntityRepository";

// Duraciones ficticias reutilizables para mostrar etiquetas del tipo "Hace …".
const DEFAULT_SINCE_LABELS_KEYS = [
  "time.ago.eightHours",
  "time.ago.sixHours",
  "time.ago.fiveHours",
  "time.ago.threeHours",
  "time.ago.twoHours",
  "time.ago.oneHour",
  "time.ago.fortyFiveMinutes",
  "time.ago.thirtyMinutes",
];

/**
 * Obtiene las iniciales en mayúscula a partir de un nombre completo.
 * Se utiliza tanto en avatares de tendencias como en publicaciones simuladas.
 */
export function getInitials(name) {
  return name
    .split(" ")
    .map((part) => part.charAt(0))
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/**
 * Devuelve una clave i18n para la etiqueta del tiempo aproximado transcurrido desde que
 * apareció la tendencia. Si el dato ya viene definido en el objeto lo respeta,
 * en caso contrario toma una clave prefijada en función de la posición recibida.
 */
export function getTrendSinceLabelKey(trend, position = 0) {
  if (!trend) {
    return "time.ago.oneHour"; // default fallback
  }

  if (trend.sinceLabelKey) {
    return trend.sinceLabelKey;
  }

  return DEFAULT_SINCE_LABELS_KEYS[position % DEFAULT_SINCE_LABELS_KEYS.length];
}

/**
 * Genera una versión ampliada del resumen de la tendencia para la vista de
 * detalle. Si existen párrafos específicos se priorizan; en caso contrario se
 * construyen dos mensajes descriptivos de apoyo usando la información básica.
 */
export function buildTrendDetailNarrative(trend) {
  if (!trend) {
    return [];
  }

  if (Array.isArray(trend.detailNarrative) && trend.detailNarrative.length > 0) {
    return trend.detailNarrative;
  }

  const base = trend.longDescription ?? trend.description ?? "";
  if (!base) {
    return [];
  }

  const topic = trend.topic ?? "la tendencia";
  const extended = `${base} Redacciones especializadas y organismos consultados aportan detalles contrastados sobre ${topic.toLowerCase()}.`;
  const callToAction = `Los equipos de verificación del medio siguen monitorizando fuentes oficiales para mantener al día cada novedad sobre ${topic.toLowerCase()}.`;

  return [extended, callToAction];
}

/**
 * Busca una tendencia por su identificador dentro de todas las cronologías
 * disponibles y devuelve información contextual para saber en qué lista estaba.
 */
export function findTrendById(timelines, trendId) {
  for (const [timelineId, timeline] of Object.entries(timelines)) {
    const index = timeline.entries.findIndex((entry) => entry.id === trendId);
    if (index !== -1) {
      return {
        timelineId,
        index,
        trend: timeline.entries[index],
      };
    }
  }

  return null;
}

/**
 * Construye publicaciones ficticias que reutilizan los perfiles de voz de la
 * tendencia para poblar la conversación con comentarios y respuestas.
 */
function hashTrendSeed(value = "") {
  const normalized = String(value ?? "");
  let hash = 0;
  for (let index = 0; index < normalized.length; index += 1) {
    hash = (hash * 31 + normalized.charCodeAt(index)) % 2147483647;
  }
  return Math.abs(hash);
}

export function buildTrendNews(trend) {
  if (!trend) {
    return [];
  }

  const canonicalNews = getCanonicalNewsEntities();
  if (!canonicalNews.length) {
    return [];
  }

  const selectionSize = 3;
  const seed = hashTrendSeed(trend?.id ?? trend?.topic ?? "trend");

  return Array.from({ length: Math.min(selectionSize, canonicalNews.length) }, (_, position) => {
    const index = (seed + position) % canonicalNews.length;
    const baseNews = canonicalNews[index];

    if (!baseNews) {
      return null;
    }

    return {
      ...baseNews,
      media: position === 0 ? trend.media ?? baseNews.media ?? null : baseNews.media ?? null,
      mediaAlt: position === 0 ? trend.mediaAlt ?? baseNews.mediaAlt ?? null : baseNews.mediaAlt ?? null,
    };
  }).filter(Boolean);
}
