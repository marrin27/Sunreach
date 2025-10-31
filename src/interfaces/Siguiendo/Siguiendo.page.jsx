import { useEffect, useLayoutEffect, useRef } from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Siguiendo.module.css";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import {
  FOLLOWING_CHANNELS,
  FOLLOWING_TRENDS,
  FOLLOWING_SUGGESTIONS,
} from "./Siguiendo.data";

export default function SiguiendoPage({
  activeSection,
  onNavigateSection,
  onLogout,
  onRequestAddNews,
  onOpenProfile,
  onRememberState,
  isProfileNavActive = false,
  initialScrollTop = 0,
}) {
  // El contenedor de scroll nos permite sincronizar la posición cuando la vista se abandona.
  const scrollContainerRef = useRef(null);
  // Conservamos la última posición registrada para notificarla al desmontar el componente.
  const latestScrollTopRef = useRef(initialScrollTop ?? 0);

  // Restablecemos la posición del scroll cada vez que la aplicación recuerda un punto específico.
  useLayoutEffect(() => {
    const node = scrollContainerRef.current;
    if (!node) {
      return undefined;
    }

    const targetScrollTop = initialScrollTop ?? 0;
    const currentScrollTop = node.scrollTop ?? 0;

    if (Math.abs(currentScrollTop - targetScrollTop) <= 1) {
      latestScrollTopRef.current = currentScrollTop;
      return undefined;
    }

    const previousBehavior = node.style.scrollBehavior;
    node.style.scrollBehavior = "auto";
    node.scrollTop = targetScrollTop;
    node.style.scrollBehavior = previousBehavior;
    latestScrollTopRef.current = node.scrollTop ?? targetScrollTop;

    return undefined;
  }, [initialScrollTop]);

  // Escuchamos el desplazamiento para actualizar el registro local sin forzar re-renderizados.
  useEffect(() => {
    const node = scrollContainerRef.current;
    if (!node) {
      return undefined;
    }

    const handleScroll = () => {
      latestScrollTopRef.current = node.scrollTop ?? 0;
    };

    node.addEventListener("scroll", handleScroll, { passive: true });
    latestScrollTopRef.current = node.scrollTop ?? initialScrollTop ?? 0;

    return () => {
      node.removeEventListener("scroll", handleScroll);
    };
  }, [initialScrollTop]);

  // Al desmontar la vista compartimos la posición para que el estado se conserve en la navegación.
  useEffect(() => {
    return () => {
      onRememberState?.({ scrollTop: latestScrollTopRef.current ?? 0 });
    };
  }, [onRememberState]);

  // Propaga la navegación hacia la aplicación raíz manteniendo la firma utilizada en otras vistas.
  const handleNavigate = (section) => {
    onNavigateSection?.(section);
  };

  // Reenvía la acción del botón de "Añadir noticia" para mantener la experiencia consistente.
  const handleAddNews = () => {
    onRequestAddNews?.();
  };

  // Ejecuta el cierre de sesión desde el contexto principal.
  const handleLogout = () => {
    onLogout?.();
  };

  // Simula la apertura de un gestor de suscripciones hasta contar con la integración real.
  const handleManageSubscriptions = () => {
    console.info("Abrir gestor de siguiendo");
  };

  // Permite abrir el perfil de cualquiera de los medios listados reutilizando la navegación global.
  const handleOpenProfile = (channel) => {
    if (!channel) {
      return;
    }

    onOpenProfile?.(
      {
        id: channel.id,
        displayName: channel.displayName,
        handle: channel.handle,
      },
      {
        originSection: "Siguiendo",
        originView: "following",
      }
    );
  };

  return (
    <div className={`${layoutStyles.page} ${styles.followingPage}`}>
      <div className={`${layoutStyles.layout} ${styles.followingLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
          activeSection={activeSection}
          isProfileNavActive={isProfileNavActive}
          onNavigate={handleNavigate}
          onAddNews={handleAddNews}
          onLogout={handleLogout}
        />

        <div
          ref={scrollContainerRef}
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
            <section className={styles.mainPanel} aria-labelledby="following-heading">
              <header className={styles.mainHeader}>
                <div className={styles.titleRow}>
                  <h1 id="following-heading">Siguiendo</h1>
                  <button
                    type="button"
                    className={styles.manageButton}
                    onClick={handleManageSubscriptions}
                  >
                    <i className="fa-solid fa-gear" aria-hidden="true"></i>
                    <span>Gestionar suscripciones</span>
                  </button>
                </div>
                <p className={styles.mainDescription}>
                  Descubre lo más reciente de los canales a los que te has suscrito
                  y mantén tu feed de noticias centrado en lo que te interesa.
                </p>
              </header>

              <ul className={styles.channelList}>
                {FOLLOWING_CHANNELS.map((channel) => (
                  <li key={channel.id}>
                    <article className={styles.channelCard} aria-labelledby={`channel-${channel.id}`}>
                      <span
                        className={styles.channelAvatar}
                        style={{ "--avatar-color": channel.avatarColor }}
                        aria-hidden="true"
                      >
                        {channel.initials}
                      </span>
                      <div className={styles.channelBody}>
                        <div className={styles.channelHeader}>
                          <div className={styles.channelMeta}>
                            <h2 id={`channel-${channel.id}`} className={styles.channelName}>
                              {channel.displayName}
                            </h2>
                            <span className={styles.channelHandle}>{channel.handle}</span>
                            <span className={styles.channelStats}>
                              {channel.subscriberCountLabel}
                            </span>
                          </div>
                          <button type="button" className={styles.subscriptionButton}>
                            <i className="fa-solid fa-check" aria-hidden="true"></i>
                            <span>Suscrito</span>
                          </button>
                        </div>
                        <p className={styles.channelDescription}>{channel.description}</p>
                        <div className={styles.channelFooter}>
                          <span className={styles.channelUpdate}>{channel.updateSummary}</span>
                          <button
                            type="button"
                            className={styles.profileButton}
                            onClick={() => handleOpenProfile(channel)}
                          >
                            <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                            <span>Ver perfil</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className={threeColumnStyles.threeColumnAside} aria-label="Contexto de tus suscripciones">
            <section className={styles.insightCard} aria-labelledby="following-trends-title">
              <div className={styles.insightHeader}>
                <h2 id="following-trends-title" className={styles.insightTitle}>
                  Tendencias relacionadas
                </h2>
                <button type="button" className={styles.insightLink} onClick={() => handleNavigate("Explorar")}>
                  Ver más
                  <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                </button>
              </div>
              <ol className={styles.trendList}>
                {FOLLOWING_TRENDS.map((trend) => (
                  <li key={trend.id} className={styles.trendItem}>
                    <span className={styles.trendContext}>{trend.context}</span>
                    <span className={styles.trendTopic}>{trend.topic}</span>
                    <span className={styles.trendMeta}>{trend.meta}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section className={styles.insightCard} aria-labelledby="following-suggestions-title">
              <div className={styles.insightHeader}>
                <h2 id="following-suggestions-title" className={styles.insightTitle}>
                  Sugerencias para seguir
                </h2>
                <button type="button" className={styles.insightLink} onClick={handleManageSubscriptions}>
                  Ver todas
                  <i className="fa-solid fa-users" aria-hidden="true"></i>
                </button>
              </div>
              <div className={styles.suggestionList}>
                {FOLLOWING_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion.id}
                    type="button"
                    className={styles.suggestionItem}
                    onClick={() => handleOpenProfile(suggestion)}
                    aria-label={`Abrir perfil de ${suggestion.displayName}`}
                    style={{ "--avatar-color": suggestion.avatarColor }}
                  >
                    <span className={styles.suggestionAvatar} aria-hidden="true">
                      {suggestion.initials}
                    </span>
                    <div className={styles.suggestionMeta}>
                      <span className={styles.suggestionName}>{suggestion.displayName}</span>
                      <span className={styles.suggestionHandle}>{suggestion.handle}</span>
                      <span className={styles.suggestionReason}>{suggestion.reason}</span>
                    </div>
                    <span className={styles.suggestionAction}>Ver perfil</span>
                  </button>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
