import { formatRelativeTime } from "./date";
import { exploreVoiceProfiles } from "../repositories/exploreRepository";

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
export function buildTrendNews(trend, { now = Date.now() } = {}) {
  if (!trend) {
    return [];
  }

  const voiceProfiles = Array.isArray(trend.voiceProfiles) && trend.voiceProfiles.length
    ? trend.voiceProfiles
    : (trend.voices ?? []).map((id) => exploreVoiceProfiles[id]).filter(Boolean);

  const participants = voiceProfiles.length ? voiceProfiles : Object.values(exploreVoiceProfiles);

  const buildHandle = (name) =>
    `@${name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9 ]/g, "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "") || "voz"}`;

  // Uniformamos el texto que se mostrará en las publicaciones simuladas para
  // evitar mensajes genéricos si faltara algún dato en la tendencia origen.
  const topicLabel = (trend.topic ?? "esta cobertura").toLowerCase();
  const description = trend.description ?? trend.topic ?? "";

  return participants.slice(0, 3).map((profile, index) => {
    const postedAtDate = new Date(now - (index * 45 + 20) * 60 * 1000);
    const postedAt = postedAtDate.toISOString();
    const commentAuthor = participants[(index + 1) % participants.length];
    const replyAuthor = participants[(index + 2) % participants.length];

    return {
      id: `${trend.id}-news-${index + 1}`,
      displayName: profile.name,
      handle: buildHandle(profile.name),
      initials: getInitials(profile.name),
      tone: profile.role,
      postedAt,
      time: formatRelativeTime(postedAt, { now }),
      // Cada entrada simula una publicación periodística que cita el foco de la
      // tendencia con lenguaje informativo y sin llamadas a la participación.
      text: `${profile.role} informa: ${description}`,
      media: index === 0 ? trend.media ?? null : null,
      stats: {
        replies: 6 + index * 3,
        retweets: 18 + index * 5,
        likes: 140 + index * 30,
        dislikes: index,
        views: 2800 + index * 500,
      },
      comments: [
        {
          id: `${trend.id}-news-${index + 1}-comment-1`,
          displayName: commentAuthor.name,
          handle: buildHandle(commentAuthor.name),
          initials: getInitials(commentAuthor.name),
          postedAt: new Date(postedAtDate.getTime() + 12 * 60 * 1000).toISOString(),
          text: `Contrastamos el expediente oficial y citamos a las fuentes implicadas para sostener la cobertura sobre ${topicLabel}.`,
          likes: 12 + index * 2,
          dislikes: 0,
          replies: [
            {
              id: `${trend.id}-news-${index + 1}-reply-1`,
              displayName: replyAuthor.name,
              handle: buildHandle(replyAuthor.name),
              initials: getInitials(replyAuthor.name),
              postedAt: new Date(postedAtDate.getTime() + 22 * 60 * 1000).toISOString(),
              text: `Sumamos los documentos enviados a la redacción y verificamos los datos clave para ${topicLabel}.`,
              likes: 5 + index * 2,
              dislikes: 0,
            },
          ],
        },
      ],
    };
  });
}
