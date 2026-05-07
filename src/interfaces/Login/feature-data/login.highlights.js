import { translateStatic } from "../../../i18n/translateStatic";

/**
 * Marketing highlights rendered on the login page.
 *
 * Values are translated at module load time because this is static feature data
 * rather than component state.
 *
 * @type {Array<{icon: string, title: string, description: string}>}
 */
export const LOGIN_HIGHLIGHTS = [
  {
    icon: "fa-bolt",
    title: translateStatic("login.highlights.immediacy.title", {}, "Actualidad inmediata"),
    description: translateStatic(
      "login.highlights.immediacy.description",
      {},
      "Recibe actualizaciones minuto a minuto sobre política, deportes y entretenimiento en un solo panel."
    ),
  },
  {
    icon: "fa-chart-line",
    title: translateStatic("login.highlights.reliableAnalysis.title", {}, "Análisis confiable"),
    description: translateStatic(
      "login.highlights.reliableAnalysis.description",
      {},
      "Historias respaldadas por periodistas especializados y verificadas antes de llegar a tu pantalla."
    ),
  },
  {
    icon: "fa-earth-americas",
    title: translateStatic("login.highlights.globalCoverage.title", {}, "Cobertura global"),
    description: translateStatic(
      "login.highlights.globalCoverage.description",
      {},
      "Perspectivas locales e internacionales para entender cómo los acontecimientos impactan a tu región."
    ),
  },
];
