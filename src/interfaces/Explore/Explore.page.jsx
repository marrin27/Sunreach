import { useLayoutEffect, useMemo, useRef, useState } from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Explore.module.css";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import {
  communityVoices,
  exploreTabs,
  exploreTimelines,
  exploreVoiceProfiles,
  livePanels,
} from "./Explore.data";
const getInitials = (name) =>
  name
    .split(" ")
    .map((part) => part.charAt(0))
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default function ExplorePage({
  activeSection,
  onNavigateSection,
  onLogout,
  onRequestAddNews,
}) {
  const [activeTab, setActiveTab] = useState("para-ti");
  const pageHeaderRef = useRef(null);
  const tablistRef = useRef(null);
  const asideContainerRef = useRef(null);
  const [asideOffset, setAsideOffset] = useState(null);

  useLayoutEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    const headerElement = pageHeaderRef.current;
    const tablistElement = tablistRef.current;

    if (!headerElement && !tablistElement) {
      return undefined;
    }

    const observedElements = [headerElement, tablistElement].filter(Boolean);

    if (observedElements.length === 0) {
      return undefined;
    }

    let animationFrame = null;

    const updateOffset = () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }

      animationFrame = requestAnimationFrame(() => {
        const totalHeight = observedElements.reduce((total, element) => {
          return total + element.getBoundingClientRect().height;
        }, 0);

        const nextOffset = totalHeight > 0 ? totalHeight : null;

        setAsideOffset((previous) => {
          if (
            typeof previous === "number" &&
            typeof nextOffset === "number" &&
            Math.abs(previous - nextOffset) < 0.5
          ) {
            return previous;
          }

          if (previous === null && nextOffset === null) {
            return previous;
          }

          return nextOffset;
        });
      });
    };

    updateOffset();

    const observers = [];

    if (typeof ResizeObserver !== "undefined") {
      observedElements.forEach((element) => {
        const observer = new ResizeObserver(updateOffset);
        observer.observe(element);
        observers.push(observer);
      });
    } else {
      window.addEventListener("resize", updateOffset);
    }

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }

      if (observers.length > 0) {
        observers.forEach((observer) => observer.disconnect());
      } else {
        window.removeEventListener("resize", updateOffset);
      }
    };
  }, []);

  useLayoutEffect(() => {
    const asideContainer = asideContainerRef.current;

    if (!asideContainer || typeof asideOffset !== "number") {
      return undefined;
    }

    const safeOffset = Math.max(asideOffset, 0);

    asideContainer.style.setProperty(
      "--three-column-aside-offset",
      `${safeOffset}px`
    );

    return () => {
      asideContainer.style.removeProperty("--three-column-aside-offset");
    };
  }, [asideOffset]);

  const asideContainerClassName = useMemo(() => {
    const classes = [styles.rightRailStickyContainer];

    if (typeof asideOffset === "number") {
      classes.push(threeColumnStyles.threeColumnAsideSticky);
    }

    return classes.join(" ");
  }, [asideOffset]);

  const activeTimeline = useMemo(
    () => exploreTimelines[activeTab] ?? exploreTimelines["para-ti"],
    [activeTab]
  );

  const timelineEntries = activeTimeline.entries ?? [];

  const handleNavigate = (label) => {
    onNavigateSection?.(label);
  };

  const handleLogout = () => {
    onLogout?.();
  };

  const handleAddNews = () => {
    onRequestAddNews?.();
  };

  return (
    <div className={`${layoutStyles.page} ${styles.explorePage}`}>
      <div className={`${layoutStyles.layout} ${styles.exploreLayout}`}>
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
            <section className={styles.exploreFeed} aria-label="Descubrimiento">
              <header className={styles.pageHeader} ref={pageHeaderRef}>
                <h1 className={styles.pageTitle}>Explorar</h1>
                <label className={styles.search}>
                  <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                  <input
                    type="search"
                    placeholder="Buscar noticias"
                    aria-label="Buscar noticias"
                  />
                </label>
              </header>

              <div
                className={styles.tablist}
                ref={tablistRef}
                role="tablist"
                aria-label="Secciones de exploración"
              >
                {exploreTabs.map((tab) => {
                  const isActive = tab.id === activeTab;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`${styles.tabButton} ${
                        isActive ? styles.tabButtonActive : ""
                      }`.trim()}
                      onClick={() => setActiveTab(tab.id)}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className={styles.scrollArea}>
                <div className={styles.timelineWrapper}>
                  <div className={styles.timeline}>
                    <div className={styles.mainColumn}>
                      <section
                        className={styles.trendSection}
                        aria-label="Temas destacados"
                      >
                        <ul className={styles.trendList}>
                          {timelineEntries.map((trend) => {
                            const voiceProfiles = (trend.voices ?? [])
                              .map((id) => exploreVoiceProfiles[id])
                              .filter(Boolean);
                            const voiceNames = voiceProfiles.map(
                              (profile) => profile.name
                            );
                            const voiceGroupProps = voiceProfiles.length
                              ? {
                                  role: "group",
                                  "aria-label": `Perfiles que difunden ${trend.topic}: ${voiceNames.join(", ")}`,
                                }
                              : { "aria-hidden": true };

                            const trendItemClasses = [styles.trendItem];

                            if (trend.media) {
                              trendItemClasses.push(styles.trendItemWithMedia);
                            }

                            return (
                              <li
                                key={trend.id}
                                className={trendItemClasses.join(" ")}
                              >
                                <div className={styles.trendText}>
                                  <span className={styles.trendTopic}>{trend.topic}</span>
                                  <p className={styles.trendDescription}>{trend.description}</p>
                                  {(voiceProfiles.length > 0 || trend.activity) && (
                                    <div className={styles.trendFooter}>
                                      {voiceProfiles.length > 0 && (
                                        <div
                                          className={styles.trendAvatars}
                                          {...voiceGroupProps}
                                        >
                                          {voiceProfiles.map((profile, index) => (
                                            <span
                                              key={`${trend.id}-${profile.name}-${index}`}
                                              className={styles.trendAvatar}
                                              style={{
                                                "--trend-avatar-accent":
                                                  profile.accent ??
                                                  "linear-gradient(135deg, #2563eb, #38bdf8)",
                                              }}
                                              aria-hidden="true"
                                              title={`${profile.name} · ${profile.role}`}
                                            >
                                              {getInitials(profile.name)}
                                            </span>
                                          ))}
                                        </div>
                                      )}
                                      {trend.activity && (
                                        <div className={styles.trendActivity}>
                                          {voiceProfiles.length > 0 && (
                                            <span
                                              className={styles.trendBullet}
                                              aria-hidden="true"
                                            >
                                              &middot;
                                            </span>
                                          )}
                                          <span className={styles.trendActivityText}>
                                            {trend.activity}
                                          </span>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                                {trend.media && (
                                  <figure className={styles.trendMedia}>
                                    <img
                                      src={trend.media}
                                      alt={trend.mediaAlt ?? ""}
                                      loading="lazy"
                                    />
                                  </figure>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                        <button type="button" className={styles.showMore}>
                          Mostrar más
                        </button>
                      </section>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <aside
            className={`${threeColumnStyles.threeColumnAside} ${styles.rightRail}`.trim()}
            aria-label="Comunidad"
          >
            <div
              className={asideContainerClassName}
              ref={asideContainerRef}
            >
              <div className={styles.rightRailContent}>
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

                <section className={styles.panel}>
                  <h2 className={styles.panelTitle}>Eventos en vivo</h2>
                  <ul className={styles.liveList}>
                    {livePanels.map((panel) => (
                      <li key={panel.id} className={styles.liveItem}>
                        <span className={styles.liveTitle}>{panel.title}</span>
                        <span className={styles.liveMeta}>{panel.meta}</span>
                      </li>
                    ))}
                  </ul>
                  <button type="button" className={styles.showMoreLink}>
                    Explorar agenda completa
                  </button>
                </section>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
