import {
  CANONICAL_USERS,
  listCanonicalFollowingForHandle,
  normalizeCanonicalHandle,
} from "./canonical";
import { CURRENT_USER_HANDLE } from "./users";

const FOLLOWING_UI_METADATA = {
  "@agenciaglobal": {
    hasUnseenContent: true,
    notificationsEnabled: true,
    tags: ["Coberturas globales", "Verificacion", "Redes colaborativas"],
  },
  "@bilbaovigilante": {
    hasUnseenContent: false,
    notificationsEnabled: true,
    tags: ["Movilidad urbana", "Alertas climaticas", "Redes de apoyo"],
  },
  "@radiocosta": {
    hasUnseenContent: true,
    notificationsEnabled: false,
    tags: ["Alertas maritimas", "Redes de apoyo", "Voluntariado costero"],
  },
  "@sevillamueve": {
    hasUnseenContent: false,
    notificationsEnabled: true,
    tags: ["Movilidad urbana", "Datos abiertos", "Eventos en directo"],
  },
};

const FOLLOWING_SUGGESTION_REASONS = {
  "@monitorciudad": "Publica alertas verificadas sobre transito, clima y servicios urbanos",
  "@salud_24h": "Comparte partes sanitarios y contexto preventivo para coberturas locales",
  "@agendacultural": "Agrupa eventos confirmados y avisos culturales de interes comunitario",
};

/**
 * User rows for the Following interface derived from canonical follows.
 *
 * @type {Array<Object>}
 */
export const FOLLOWING_USERS_DATASET = listCanonicalFollowingForHandle(
  CURRENT_USER_HANDLE
).map((user) => {
  const metadata = FOLLOWING_UI_METADATA[normalizeCanonicalHandle(user.handle)] ?? {};

  return {
    id: user.id ?? user._id,
    handle: user.handle,
    followerCount: user.stats?.followers ?? 0,
    summary: user.bio,
    hasUnseenContent: metadata.hasUnseenContent ?? false,
    notificationsEnabled: metadata.notificationsEnabled ?? true,
    tags: metadata.tags ?? user.tags ?? [],
  };
});

/**
 * Suggested user rows for the Following aside and discovery flows.
 *
 * @type {Array<Object>}
 */
export const FOLLOWING_SUGGESTIONS_DATASET = Object.entries(
  FOLLOWING_SUGGESTION_REASONS
)
  .map(([handle, reason]) => {
    const user = CANONICAL_USERS.find(
      (candidate) => normalizeCanonicalHandle(candidate.handle) === handle
    );

    return user
      ? {
          id: user.id ?? user._id,
          handle: user.handle,
          reason,
        }
      : null;
  })
  .filter(Boolean);
