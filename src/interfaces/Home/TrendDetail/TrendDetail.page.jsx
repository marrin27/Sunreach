import { useMemo } from "react";

import layoutStyles from "../../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./TrendDetail.module.css";
import { NavigationSidebar } from "../../../components/NavigationSidebar";
import { Post } from "../../../components/Post";
import {
  communityVoices,
  exploreTimelines,
  exploreVoiceProfiles,
} from "../../../shared/data/explore";
import {
  buildTrendDetailNarrative,
  buildTrendPosts,
  findTrendById,
  getInitials,
  getTrendSinceLabel,
} from "../../../shared/utils/trends";

/**
 * Interfaz dedicada a mostrar el detalle de una tendencia concreta imitando el
 * diseño de la captura proporcionada. La columna principal cambia su estructura
 * mientras que las columnas laterales conservan el contenido original.
 *
 * Al residir dentro de la interfaz de inicio garantizamos que la navegación
 * desde "Explorar" conserve el mismo contexto global solicitado.
 */
export default function TrendDetailPage({
  activeSection,
  trendId,
  onNavigateSection,
  onLogout,
  onRequestAddNews,
  onCloseTrend,
}) {
  const trendContext = useMemo(
    () => findTrendById(exploreTimelines, trendId),
    [trendId]
  );

  const resolvedTrend = useMemo(() => {
    if (!trendContext) {
      return null;
    }

    const voiceProfiles = (trendContext.trend.voices ?? [])
      .map((id) => exploreVoiceProfiles[id])
      .filter(Boolean);

    return {
      ...trendContext.trend,
      voiceProfiles,
    };
  }, [trendContext]);

  const sinceLabel = getTrendSinceLabel(trendContext?.trend, trendContext?.index ?? 0);
  const activityLabelParts = [sinceLabel, trendContext?.trend.activity].filter(Boolean);
  const activityLabel = activityLabelParts.join(" · ");
  const detailNarrative = buildTrendDetailNarrative(resolvedTrend);
  const trendPosts = useMemo(
    () => buildTrendPosts(resolvedTrend),
    [resolvedTrend]
  );

  const handleNavigate = (label) => {
    onNavigateSection?.(label);
  };

  const handleLogout = () => {
    onLogout?.();
  };

  const handleAddNews = () => {
    onRequestAddNews?.();
  };

  const handleBack = () => {
    onCloseTrend?.();
  };

  return (
    <div className={`${layoutStyles.page} ${styles.detailPage}`}>
      <div className={`${layoutStyles.layout} ${styles.detailLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
          activeSection={activeSection}
          onNavigate={handleNavigate}
          onAddNews={handleAddNews}
          onLogout={handleLogout}
        />

        <div
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
            <section
              className={styles.detailMain}
              aria-label={
                resolvedTrend
                  ? `Detalle ampliado de ${resolvedTrend.topic}`
                  : "Detalle de tendencia"
              }
            >
              <div className={styles.scrollArea}>
                <div className={styles.detailHeader}>
                  <button
                    type="button"
                    className={styles.backButton}
                    onClick={handleBack}
                  >
                    <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
                    Volver a explorar
                  </button>
                  <span className={styles.detailLabel}>Tendencia</span>
                  <h1 className={styles.detailTitle}>
                    {resolvedTrend ? resolvedTrend.topic : "Tendencia no encontrada"}
                  </h1>
                  {resolvedTrend ? (
                    <p className={styles.detailMeta}>{activityLabel}</p>
                  ) : null}
                </div>

                {resolvedTrend ? (
                  <div className={styles.detailBody}>
                    {detailNarrative.map((paragraph, index) => (
                      <p key={`${resolvedTrend.id}-paragraph-${index}`}>{paragraph}</p>
                    ))}
                  </div>
                ) : (
                  <p className={styles.detailBodyFallback}>
                    No hemos encontrado información sobre la tendencia seleccionada.
                  </p>
                )}

                {trendPosts.length > 0 ? (
                  <section
                    className={styles.detailPosts}
                    aria-label="Publicaciones vinculadas a la tendencia"
                  >
                    <h2>Conversaciones destacadas</h2>
                    <div className={styles.postsList}>
                      {trendPosts.map((post) => (
                        <Post key={post.id} post={post} showComments />
                      ))}
                    </div>
                  </section>
                ) : null}
              </div>
            </section>
          </div>

          <aside
            className={`${threeColumnStyles.threeColumnAside} ${styles.rightRail}`.trim()}
            aria-label="Comunidad"
          >
            <section className={styles.panel}>
              <h2 className={styles.panelTitle}>Creadoras destacadas</h2>
              <ul className={styles.voiceList}>
                {communityVoices.map((voice) => (
                  <li key={voice.id} className={styles.voiceItem}>
                    <div
                      className={styles.voiceAvatar}
                      aria-hidden="true"
                      style={{ "--voice-accent": voice.accent }}
                    >
                      {getInitials(voice.name)}
                    </div>
                    <div className={styles.voiceInfo}>
                      <span className={styles.voiceName}>{voice.name}</span>
                      <span className={styles.voiceHandle}>{voice.handle}</span>
                      <p className={styles.voiceBio}>{voice.bio}</p>
                    </div>
                    <button type="button" className={styles.voiceAction}>
                      Seguir
                    </button>
                  </li>
                ))}
              </ul>
              <button type="button" className={styles.showMoreLink}>
                Ver todas las recomendaciones
              </button>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
