import { useMemo, useState } from "react";

import layoutStyles from "../Home/Home.module.css";
import styles from "./Explore.module.css";
import { NAV_ITEMS } from "../../shared/constants/navigation";

const exploreTabs = [
  { id: "para-ti", label: "Para ti" },
  { id: "actualidad", label: "Actualidad" },
  { id: "politica", label: "Política" },
  { id: "economia", label: "Economía" },
  { id: "deportes", label: "Deportes" },
  { id: "cultura", label: "Cultura" },
  { id: "internacional", label: "Internacional" },
];

const exploreContentByTab = {
  "para-ti": {
    heading: "Noticias destacadas para ti",
    highlights: [
      {
        id: "para-ti-1",
        category: "Última hora",
        title: "El Congreso aprueba la nueva ley de movilidad sostenible",
        summary:
          "El texto recibe el apoyo de una amplia mayoría y plantea incentivos para el transporte público y la micromovilidad.",
        meta: "El País · Hace 12 minutos",
        stats: "3,4 mil comentarios",
        accent: "linear-gradient(135deg, #2563eb, #22d3ee)",
        icon: "fa-solid fa-bus-simple",
      },
      {
        id: "para-ti-2",
        category: "Sociedad",
        title: "Las aulas españolas incorporan inteligencia artificial personalizada",
        summary:
          "Centros públicos de Madrid y Barcelona estrenan pilotos para adaptar los contenidos al ritmo de cada estudiante.",
        meta: "El Mundo · Hace 35 minutos",
        stats: "2,1 mil compartidos",
        accent: "linear-gradient(135deg, #f97316, #fb7185)",
        icon: "fa-solid fa-graduation-cap",
      },
      {
        id: "para-ti-3",
        category: "Medio ambiente",
        title: "España supera su récord de generación solar en primavera",
        summary:
          "La aportación fotovoltaica cubre el 42% de la demanda eléctrica diaria con especial protagonismo en el sur.",
        meta: "La Vanguardia · Hace 1 hora",
        stats: "1,8 mil lecturas",
        accent: "linear-gradient(135deg, #10b981, #14b8a6)",
        icon: "fa-solid fa-sun",
      },
    ],
    digestTitle: "Resumen del día",
    digest: [
      {
        id: "para-ti-d1",
        category: "España · Sigue en directo",
        headline: "Temporal atlántico deja avisos por lluvias en seis comunidades",
        meta: "5.200 personas lo siguen",
      },
      {
        id: "para-ti-d2",
        category: "Tecnología",
        headline: "Las grandes telecos pactan compartir redes 5G en zonas rurales",
        meta: "3,1 mil comentarios",
      },
      {
        id: "para-ti-d3",
        category: "Cultura",
        headline: "El Festival de Málaga anuncia programación paritaria",
        meta: "1,2 mil reservas anticipadas",
      },
    ],
    trendsTitle: "Tendencias en España",
    trends: [
      {
        id: "para-ti-t1",
        context: "Tendencia en Política",
        topic: "Reforma fiscal",
        meta: "32,1 mil publicaciones",
      },
      {
        id: "para-ti-t2",
        context: "Tendencia en Tecnología",
        topic: "IA generativa",
        meta: "27,4 mil publicaciones",
      },
      {
        id: "para-ti-t3",
        context: "Tendencia en Cultura",
        topic: "Premios Goya",
        meta: "18,9 mil publicaciones",
      },
      {
        id: "para-ti-t4",
        context: "Tendencia en Deportes",
        topic: "Final Copa del Rey",
        meta: "45,6 mil publicaciones",
      },
    ],
  },
  actualidad: {
    heading: "Actualidad al minuto",
    highlights: [
      {
        id: "actualidad-1",
        category: "Gobierno",
        title: "Moncloa presenta un plan de vivienda joven con ayudas directas",
        summary:
          "El programa cubrirá hasta el 25% del alquiler durante dos años en ciudades con mayores precios.",
        meta: "ABC · Hace 9 minutos",
        stats: "2,9 mil reacciones",
        accent: "linear-gradient(135deg, #3b82f6, #60a5fa)",
        icon: "fa-solid fa-building",
      },
      {
        id: "actualidad-2",
        category: "Sanidad",
        title: "Sanidad lanza una campaña de vacunación reforzada en otoño",
        summary:
          "Las comunidades coordinan puntos móviles para llegar a zonas rurales antes del invierno.",
        meta: "El Diario · Hace 27 minutos",
        stats: "1,5 mil compartidos",
        accent: "linear-gradient(135deg, #a855f7, #6366f1)",
        icon: "fa-solid fa-syringe",
      },
    ],
    digestTitle: "Claves de la jornada",
    digest: [
      {
        id: "actualidad-d1",
        category: "Transporte",
        headline: "Renfe refuerza los AVE ante el puente de mayo",
        meta: "2,4 mil plazas extra",
      },
      {
        id: "actualidad-d2",
        category: "Medio ambiente",
        headline: "Aemet prevé una subida generalizada de temperaturas",
        meta: "Hasta 6ºC más en el norte",
      },
      {
        id: "actualidad-d3",
        category: "Internacional",
        headline: "Acuerdo histórico entre la UE y Mercosur se reactiva",
        meta: "Análisis en curso",
      },
    ],
    trendsTitle: "Qué está pasando ahora",
    trends: [
      {
        id: "actualidad-t1",
        context: "Tendencia en Sociedad",
        topic: "Huelga de taxis",
        meta: "18,2 mil publicaciones",
      },
      {
        id: "actualidad-t2",
        context: "Tendencia en Economía",
        topic: "Inflación",
        meta: "22,6 mil publicaciones",
      },
      {
        id: "actualidad-t3",
        context: "Tendencia en Medio ambiente",
        topic: "Ola de calor",
        meta: "11,4 mil publicaciones",
      },
    ],
  },
  politica: {
    heading: "Política nacional e internacional",
    highlights: [
      {
        id: "politica-1",
        category: "Congreso",
        title: "Debate sobre la reforma electoral concentra el foco",
        summary:
          "Los partidos negocian cambios en la ley para reforzar la representación territorial.",
        meta: "Europa Press · Hace 5 minutos",
        stats: "1,2 mil comentarios",
        accent: "linear-gradient(135deg, #2563eb, #1d4ed8)",
        icon: "fa-solid fa-scale-balanced",
      },
      {
        id: "politica-2",
        category: "Internacional",
        title: "Cumbre europea aborda la autonomía energética",
        summary:
          "Los líderes acuerdan acelerar la implantación de renovables y fortalecer las interconexiones.",
        meta: "El País · Hace 43 minutos",
        stats: "980 compartidos",
        accent: "linear-gradient(135deg, #db2777, #ec4899)",
        icon: "fa-solid fa-handshake-simple",
      },
    ],
    digestTitle: "En el radar",
    digest: [
      {
        id: "politica-d1",
        category: "Justicia",
        headline: "El Constitucional admite a trámite el recurso sobre la ley de vivienda",
        meta: "Seguimiento especial",
      },
      {
        id: "politica-d2",
        category: "Parlamento",
        headline: "Se reabre la comisión de investigación sobre financiación",
        meta: "Sesión convocada",
      },
    ],
    trendsTitle: "Debates políticos",
    trends: [
      {
        id: "politica-t1",
        context: "Tendencia",
        topic: "Pacto territorial",
        meta: "12,8 mil publicaciones",
      },
      {
        id: "politica-t2",
        context: "Tendencia",
        topic: "Ley de transparencia",
        meta: "9,7 mil publicaciones",
      },
    ],
  },
  economia: {
    heading: "Economía y mercados",
    highlights: [
      {
        id: "economia-1",
        category: "Mercados",
        title: "El Ibex 35 encadena su quinta subida consecutiva",
        summary:
          "Los valores bancarios lideran la sesión tras la mejora de perspectivas por parte del BCE.",
        meta: "Cinco Días · Hace 18 minutos",
        stats: "1,1 mil comentarios",
        accent: "linear-gradient(135deg, #16a34a, #22c55e)",
        icon: "fa-solid fa-chart-line",
      },
      {
        id: "economia-2",
        category: "Empresa",
        title: "Una startup española capta 120 millones para biotecnología",
        summary:
          "La ronda de inversión impulsa nuevas terapias celulares y la expansión internacional.",
        meta: "Expansión · Hace 54 minutos",
        stats: "640 compartidos",
        accent: "linear-gradient(135deg, #f59e0b, #f97316)",
        icon: "fa-solid fa-dna",
      },
    ],
    digestTitle: "Indicadores clave",
    digest: [
      {
        id: "economia-d1",
        category: "Macroeconomía",
        headline: "El PIB crece un 0,6% en el primer trimestre",
        meta: "Dato provisional",
      },
      {
        id: "economia-d2",
        category: "Consumo",
        headline: "El gasto en comercio minorista sube un 3,2%",
        meta: "INE",
      },
    ],
    trendsTitle: "Temas económicos",
    trends: [
      {
        id: "economia-t1",
        context: "Tendencia",
        topic: "Reforma laboral",
        meta: "16,4 mil publicaciones",
      },
      {
        id: "economia-t2",
        context: "Tendencia",
        topic: "Startups",
        meta: "8,2 mil publicaciones",
      },
    ],
  },
  deportes: {
    heading: "Deportes en directo",
    highlights: [
      {
        id: "deportes-1",
        category: "Fútbol",
        title: "El derbi madrileño se decide en el descuento",
        summary:
          "Un gol de cabeza en el tiempo añadido da la victoria al Atlético en el Bernabéu.",
        meta: "Marca · Hace 7 minutos",
        stats: "4,5 mil reacciones",
        accent: "linear-gradient(135deg, #dc2626, #f87171)",
        icon: "fa-solid fa-futbol",
      },
      {
        id: "deportes-2",
        category: "Baloncesto",
        title: "El Barça fuerza el quinto partido en la Euroliga",
        summary:
          "Los blaugranas igualan la serie tras una remontada en el último cuarto.",
        meta: "Gigantes del Basket · Hace 31 minutos",
        stats: "2,2 mil comentarios",
        accent: "linear-gradient(135deg, #2563eb, #4f46e5)",
        icon: "fa-solid fa-basketball",
      },
    ],
    digestTitle: "Agenda deportiva",
    digest: [
      {
        id: "deportes-d1",
        category: "Tenis",
        headline: "Alcaraz avanza a semifinales en Madrid",
        meta: "Partido este viernes",
      },
      {
        id: "deportes-d2",
        category: "Ciclismo",
        headline: "El Giro arranca con una contrarreloj urbana",
        meta: "Etapa inaugural",
      },
    ],
    trendsTitle: "Lo que se comenta",
    trends: [
      {
        id: "deportes-t1",
        context: "Tendencia",
        topic: "Final Champions",
        meta: "55,1 mil publicaciones",
      },
      {
        id: "deportes-t2",
        context: "Tendencia",
        topic: "MVP Liga ACB",
        meta: "9,4 mil publicaciones",
      },
    ],
  },
  cultura: {
    heading: "Cultura y espectáculos",
    highlights: [
      {
        id: "cultura-1",
        category: "Cine",
        title: "La nueva película de Almodóvar arrasa en Cannes",
        summary:
          "El director manchego recibe una ovación de diez minutos tras el preestreno.",
        meta: "Fotogramas · Hace 22 minutos",
        stats: "7,8 mil comentarios",
        accent: "linear-gradient(135deg, #9333ea, #6366f1)",
        icon: "fa-solid fa-film",
      },
      {
        id: "cultura-2",
        category: "Libros",
        title: "Un autor español lidera la lista de best sellers en EE UU",
        summary:
          "La novela histórica rompe récords de ventas tras su traducción.",
        meta: "El Cultural · Hace 48 minutos",
        stats: "3,6 mil compartidos",
        accent: "linear-gradient(135deg, #f97316, #fb7185)",
        icon: "fa-solid fa-book-open",
      },
    ],
    digestTitle: "Recomendaciones",
    digest: [
      {
        id: "cultura-d1",
        category: "Teatro",
        headline: "Estreno de una obra inmersiva en Madrid",
        meta: "Entradas casi agotadas",
      },
      {
        id: "cultura-d2",
        category: "Arte",
        headline: "El Prado inaugura una muestra sobre Sorolla",
        meta: "Visitas guiadas disponibles",
      },
    ],
    trendsTitle: "Escena cultural",
    trends: [
      {
        id: "cultura-t1",
        context: "Tendencia",
        topic: "Premios Goya",
        meta: "18,9 mil publicaciones",
      },
      {
        id: "cultura-t2",
        context: "Tendencia",
        topic: "Feria del Libro",
        meta: "4,7 mil publicaciones",
      },
    ],
  },
  internacional: {
    heading: "Internacional",
    highlights: [
      {
        id: "internacional-1",
        category: "UE",
        title: "Bruselas lanza un plan para impulsar la competitividad",
        summary:
          "La Comisión propone incentivos fiscales y colaboración público-privada.",
        meta: "Politico · Hace 14 minutos",
        stats: "1,9 mil comentarios",
        accent: "linear-gradient(135deg, #2563eb, #1d4ed8)",
        icon: "fa-solid fa-earth-europe",
      },
      {
        id: "internacional-2",
        category: "Asia",
        title: "Japón aprueba un paquete de estímulo económico",
        summary:
          "El gobierno destina 200.000 millones de yenes a innovación y transición energética.",
        meta: "Nikkei Asia · Hace 1 hora",
        stats: "1,1 mil compartidos",
        accent: "linear-gradient(135deg, #0ea5e9, #22d3ee)",
        icon: "fa-solid fa-hand-holding-dollar",
      },
    ],
    digestTitle: "Mapa global",
    digest: [
      {
        id: "internacional-d1",
        category: "Estados Unidos",
        headline: "El Senado desbloquea el techo de deuda",
        meta: "Votación en marcha",
      },
      {
        id: "internacional-d2",
        category: "Latinoamérica",
        headline: "México anuncia reformas fiscales",
        meta: "Análisis de expertos",
      },
    ],
    trendsTitle: "Perspectiva internacional",
    trends: [
      {
        id: "internacional-t1",
        context: "Tendencia",
        topic: "Guerra comercial",
        meta: "21,3 mil publicaciones",
      },
      {
        id: "internacional-t2",
        context: "Tendencia",
        topic: "Cumbre del clima",
        meta: "15,6 mil publicaciones",
      },
    ],
  },
};

export default function ExplorePage({
  onLogout,
  activeSection = "Explorar",
  onNavigateSection,
  onRequestAddNews,
} = {}) {
  const [activeTab, setActiveTab] = useState(exploreTabs[0].id);

  const activeContent = useMemo(
    () => exploreContentByTab[activeTab] ?? exploreContentByTab["para-ti"],
    [activeTab]
  );

  const handleNavClick = (label) => {
    if (label === "Inicio" || label === "Explorar") {
      onNavigateSection?.(label);
      return;
    }

    console.info(`La sección ${label} estará disponible próximamente.`);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    onLogout?.();
  };

  const handleAddNews = () => {
    if (typeof onRequestAddNews === "function") {
      onRequestAddNews();
      return;
    }

    onNavigateSection?.("Inicio");
  };

  return (
    <div className={layoutStyles.page}>
      <div className={layoutStyles.layout}>
        <aside className={layoutStyles.sidebar}>
          <div className={layoutStyles.brand}>
            <i className="fa-solid fa-newspaper" aria-hidden="true"></i>
            Noticias 24/7
          </div>
          <nav>
            <ul className={layoutStyles.navList}>
              {NAV_ITEMS.map((item) => {
                const isActive = item.label === activeSection;
                return (
                  <li key={item.label}>
                    <button
                      type="button"
                      className={`${layoutStyles.navItem} ${
                        isActive ? layoutStyles.navItemActive : ""
                      }`.trim()}
                      onClick={() => handleNavClick(item.label)}
                      aria-current={isActive ? "page" : undefined}
                    >
                      <i className={item.icon} aria-hidden="true"></i>
                      <span>{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
          <button
            type="button"
            className={layoutStyles.postButton}
            onClick={handleAddNews}
          >
            Añadir noticia
          </button>
          <button
            type="button"
            className={`${layoutStyles.navItem} ${layoutStyles.logoutButton}`}
            onClick={handleLogout}
          >
            <i className="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i>
            <span>Cerrar sesión</span>
          </button>
        </aside>

        <section className={layoutStyles.feed}>
          <div className={`${layoutStyles.feedTimeline} ${styles.exploreTimeline}`}>
            <div className={styles.exploreHeader}>
              <span className={styles.exploreTitle}>Explorar</span>
              <label className={styles.exploreSearch}>
                <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                <input type="search" placeholder="Buscar noticias" aria-label="Buscar noticias" />
              </label>
            </div>
            <div
              className={styles.exploreTabs}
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
                    className={`${styles.exploreTab} ${
                      isActive ? styles.exploreTabActive : ""
                    }`.trim()}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <div className={styles.exploreContent}>
              <section
                className={styles.exploreHighlights}
                aria-labelledby="explore-highlights-heading"
              >
                <h2
                  id="explore-highlights-heading"
                  className={styles.exploreSectionTitle}
                >
                  {activeContent.heading}
                </h2>
                <ul className={styles.exploreStories}>
                  {activeContent.highlights.map((story) => (
                    <li key={story.id} className={styles.exploreStory}>
                      <div className={styles.exploreStoryBody}>
                        <span className={styles.exploreStoryCategory}>
                          {story.category}
                        </span>
                        <h3 className={styles.exploreStoryTitle}>{story.title}</h3>
                        <p className={styles.exploreStorySummary}>{story.summary}</p>
                        <div className={styles.exploreStoryMeta}>
                          <span>{story.meta}</span>
                          {story.stats ? <span>{story.stats}</span> : null}
                        </div>
                      </div>
                      <div
                        className={styles.exploreStoryVisual}
                        aria-hidden="true"
                        style={{ "--explore-story-accent": story.accent }}
                      >
                        <i
                          className={story.icon ?? "fa-solid fa-newspaper"}
                          aria-hidden="true"
                        ></i>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
              <aside className={styles.exploreSidebar} aria-label="Temas destacados">
                <section
                  className={styles.exploreDigest}
                  aria-labelledby="explore-digest-heading"
                >
                  <h2
                    id="explore-digest-heading"
                    className={styles.exploreSectionTitle}
                  >
                    {activeContent.digestTitle}
                  </h2>
                  <ul className={styles.exploreDigestList}>
                    {activeContent.digest.map((item) => (
                      <li key={item.id} className={styles.exploreDigestItem}>
                        <span className={styles.exploreDigestCategory}>
                          {item.category}
                        </span>
                        <h3 className={styles.exploreDigestHeadline}>
                          {item.headline}
                        </h3>
                        <p className={styles.exploreDigestMeta}>{item.meta}</p>
                      </li>
                    ))}
                  </ul>
                </section>
                <section
                  className={styles.exploreTrends}
                  aria-labelledby="explore-trends-heading"
                >
                  <h2
                    id="explore-trends-heading"
                    className={styles.exploreSectionTitle}
                  >
                    {activeContent.trendsTitle}
                  </h2>
                  <ul className={styles.exploreTrendList}>
                    {activeContent.trends.map((trend) => (
                      <li key={trend.id} className={styles.exploreTrendItem}>
                        <div className={styles.exploreTrendText}>
                          <span className={styles.exploreTrendContext}>
                            {trend.context}
                          </span>
                          <span className={styles.exploreTrendTopic}>
                            {trend.topic}
                          </span>
                          <span className={styles.exploreTrendMeta}>
                            {trend.meta}
                          </span>
                        </div>
                        <button
                          type="button"
                          className={styles.exploreTrendAction}
                          aria-label={`Ver opciones para ${trend.topic}`}
                        >
                          <i className="fa-solid fa-ellipsis" aria-hidden="true"></i>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              </aside>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
