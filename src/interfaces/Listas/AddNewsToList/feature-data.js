import { CURRENT_PROFILE_HANDLE } from "../../../shared/domain/profiles";
import { getProfileByHandle, hydrateProfileEntry } from "../../../shared/repositories/profile/selectors";
import { LIMITS } from "../../../shared/constants/constants";

export const addNewsTabs = [
  { id: "top", label: "Top" },
  { id: "recientes", label: "Recientes" },
];

function normalizeUserTimelinePosts() {
  const profile = getProfileByHandle(CURRENT_PROFILE_HANDLE);
  const timeline = Array.isArray(profile?.timeline) ? profile.timeline : [];

  return timeline.map((post) => {
    const resolvedPost = {
      ...post,
      displayName: profile?.displayName ?? post.displayName,
      handle: profile?.handle ?? post.handle,
      initials: profile?.initials ?? post.initials,
      avatarUrl: profile?.avatarUrl ?? post.avatarUrl,
    };

    return {
      ...resolvedPost,
      ...hydrateProfileEntry(resolvedPost),
    };
  });
}

function sortByEngagement(posts) {
  return [...posts].sort((a, b) => {
    const aScore = (a.stats?.likes ?? 0) + (a.stats?.retweets ?? 0);
    const bScore = (b.stats?.likes ?? 0) + (b.stats?.retweets ?? 0);

    return bScore - aScore;
  });
}

const hydratePostEntry = (post) => ({
  ...post,
  ...hydrateProfileEntry(post),
});

function sortByRecency(posts) {
  return [...posts].sort(
    (a, b) => new Date(b.postedAt ?? 0) - new Date(a.postedAt ?? 0)
  );
}

export function buildUserDefaultDataset() {
  const normalized = normalizeUserTimelinePosts();

  return {
    top: { posts: sortByEngagement(normalized).slice(0, LIMITS.searchResultsMaxPosts) },
    recientes: { posts: sortByRecency(normalized).slice(0, LIMITS.searchResultsMaxPosts) },
  };
}

const algorithmicBasePosts = [
  {
    id: "alg-movilidad-1",
    displayName: "Movilidad Sevilla",
    handle: "@SevillaMueve",
    initials: "MS",
    avatarUrl:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
    postedAt: "2024-04-17T06:45:00Z",
    text:
      "Refuerzo progresivo en líneas 27 y C4 tras el pico de viajeros. Añadimos desvíos sugeridos y horarios en tiempo real.",
    media:
      "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80",
    stats: { replies: 19, retweets: 38, likes: 264, dislikes: 2, views: 18900 },
  },
  {
    id: "alg-energia-1",
    displayName: "Observatorio Energético",
    handle: "@energia_vecinal",
    initials: "EV",
    avatarUrl:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=200&q=80",
    postedAt: "2024-04-16T21:10:00Z",
    text:
      "Mapa interactivo con comparativa de tarifas eléctricas y escenarios de autoconsumo compartido. Incluimos calculadora rápida.",
    stats: { replies: 11, retweets: 27, likes: 204, dislikes: 1, views: 14300 },
  },
  {
    id: "alg-radio-1",
    displayName: "Radio Costa Comunitaria",
    handle: "@RadioCosta",
    initials: "RC",
    avatarUrl:
      "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=200&q=80",
    postedAt: "2024-04-16T18:15:00Z",
    text:
      "Podcast especial con portavoces marítimos: efectos de la nueva normativa y apoyo solicitado a Puertos del Estado.",
    stats: { replies: 14, retweets: 31, likes: 215, dislikes: 1, views: 16800 },
  },
  {
    id: "alg-salud-1",
    displayName: "Salud Comunitaria",
    handle: "@Salud_24h",
    initials: "SC",
    avatarUrl:
      "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=200&q=80",
    postedAt: "2024-04-15T10:35:00Z",
    text:
      "Nuevo protocolo de atención primaria para pacientes crónicos: coberturas, ratios y hoja de ruta de digitalización.",
    stats: { replies: 8, retweets: 20, likes: 172, dislikes: 1, views: 11200 },
  },
  {
    id: "alg-territorio-1",
    displayName: "Revista Territorio",
    handle: "@territorio_analitico",
    initials: "RT",
    avatarUrl:
      "https://images.unsplash.com/photo-1471109880861-75cec67f8b68?auto=format&fit=crop&w=200&q=80",
    postedAt: "2024-04-14T19:40:00Z",
    text:
      "Crónica de la asamblea ciudadana de vivienda en Zaragoza con acuerdos, cesiones de suelo y calendario de implementación.",
    stats: { replies: 21, retweets: 46, likes: 281, dislikes: 3, views: 21700 },
  },
  {
    id: "alg-metro-1",
    displayName: "Metro de Sevilla",
    handle: "@MetroSev",
    initials: "MS",
    avatarUrl:
      "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=200&q=80",
    postedAt: "2024-04-14T08:20:00Z",
    text:
      "Mantenimiento programado en San Bernardo de 22:00 a 06:00. Servicio cada 20 minutos y personal de refuerzo en estaciones clave.",
    stats: { replies: 10, retweets: 25, likes: 184, dislikes: 1, views: 12100 },
  },
].map(hydratePostEntry);

const algorithmicRecentPosts = sortByRecency(algorithmicBasePosts);

export const addNewsSearchDataset = {
  top: { posts: sortByEngagement(algorithmicBasePosts) },
  recientes: { posts: algorithmicRecentPosts },
};
