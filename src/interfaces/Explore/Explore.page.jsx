import { useMemo, useState } from "react";

import layoutStyles from "../Home/Home.module.css";
import styles from "./Explore.module.css";
import { NAV_ITEMS } from "../../shared/constants/navigation";

const exploreTabs = [
  { id: "para-ti", label: "Para ti" },
  { id: "actualidad", label: "Actualidad" },
  { id: "economia", label: "Economía" },
  { id: "deportes", label: "Deportes" },
  { id: "cultura", label: "Cultura" },
  { id: "internacional", label: "Internacional" },
];

const exploreTimelines = {
  "para-ti": {
    spotlight: {
      id: "spotlight-para-ti",
      label: "Para ti · Conversación destacada",
      title:
        "Vecinos convierten una estación abandonada en biblioteca abierta",
      description:
        "Más de 80 voluntarios del barrio de Santa Bárbara organizan turnos para mantener el espacio abierto y compartir libros donados.",
      author: "Lucía Ortega · Impulsora vecinal",
      stats: "Tema impulsado por vecindario y grupos escolares",
      accent: "linear-gradient(120deg, #2563eb, #60a5fa)",
    },
    trends: [
      {
        id: "para-ti-1",
        rank: 1,
        context: "Tendencia en España",
        topic: "#EstacionViva",
        description:
          "Residentes comparten fotos de la biblioteca comunitaria recién inaugurada.",
        activity: "28,4 mil publicaciones",
        contributor: "Impulsado por @LecturasBarrio",
      },
      {
        id: "para-ti-2",
        rank: 2,
        context: "Debate",
        topic: "Plazas sin coches",
        description:
          "Urbanistas amateurs y repartidores comentan el plan piloto de calles tranquilas.",
        activity: "19,7 mil publicaciones",
        contributor: "Iniciado por Laura · Repartidora en Zaragoza",
      },
      {
        id: "para-ti-3",
        rank: 3,
        context: "Tecnología cívica",
        topic: "Mapas de calor vecinales",
        description:
          "Estudiantes y bomberos colaboran para localizar zonas sin sombra durante el verano.",
        activity: "12,3 mil publicaciones",
        contributor: "Proyecto colaborativo de @SombraParaTodos",
      },
      {
        id: "para-ti-4",
        rank: 4,
        context: "Cultura urbana",
        topic: "Mercadillo editorial independiente",
        description:
          "Autores autoeditados y librerías de barrio relatan ventas récord del fin de semana.",
        activity: "9,1 mil publicaciones",
        contributor: "Organiza Clara · Librera itinerante",
      },
      {
        id: "para-ti-5",
        rank: 5,
        context: "Foro ciudadano",
        topic: "Huertos en azoteas",
        description:
          "Comunidades de vecinos comparten cosechas y tutoriales de riego eficiente.",
        activity: "7,4 mil publicaciones",
        contributor: "Miguel · Arquitecto técnico y hortelano",
      },
    ],
  },
  actualidad: {
    spotlight: {
      id: "spotlight-actualidad",
      label: "Actualidad · Cobertura colaborativa",
      title: "Reporteras locales narran la riada en Girona",
      description:
        "Equipos de protección civil y vecinas transmiten en directo la crecida del Ter y coordinan centros de ayuda.",
      author: "Red de Radioaficionadas de Girona",
      stats: "Seguimiento en tiempo real por 1.800 voluntarias",
      accent: "linear-gradient(120deg, #7c3aed, #38bdf8)",
    },
    trends: [
      {
        id: "actualidad-1",
        rank: 1,
        context: "Lo último",
        topic: "Plan de vivienda joven",
        description:
          "Inquilinos y propietarias debaten ayudas directas al alquiler en ciudades saturadas.",
        activity: "23,2 mil publicaciones",
        contributor: "Moderado por Sofía · Trabajadora social",
      },
      {
        id: "actualidad-2",
        rank: 2,
        context: "Directo",
        topic: "Temporal atlántico",
        description:
          "Marineros y meteorólogos ciudadanos comparten avisos desde la costa noroeste.",
        activity: "17,5 mil publicaciones",
        contributor: "Coordinado por @RedMeteoBarrial",
      },
      {
        id: "actualidad-3",
        rank: 3,
        context: "Opinión",
        topic: "Semana laboral de cuatro días",
        description:
          "Pequeñas empresas y autónomos relatan pruebas piloto en Valencia y Bilbao.",
        activity: "14,8 mil publicaciones",
        contributor: "Voceras: Cooperativa Obrera Norte",
      },
      {
        id: "actualidad-4",
        rank: 4,
        context: "Servicio público",
        topic: "Consultorios móviles",
        description:
          "Personal sanitario y asociaciones gitanas anuncian rutas médicas por pueblos.",
        activity: "10,6 mil publicaciones",
        contributor: "Colectivo Salud Cercana",
      },
      {
        id: "actualidad-5",
        rank: 5,
        context: "Ciudad",
        topic: "Peajes urbanos",
        description:
          "Taxistas, ciclistas y comercios debaten la propuesta de Madrid centro.",
        activity: "9,9 mil publicaciones",
        contributor: "Mesa abierta organizada por @MovilidadMadrid",
      },
    ],
  },
  economia: {
    spotlight: {
      id: "spotlight-economia",
      label: "Economía · Idea destacada",
      title: "Cooperativa textil lanza bonos vecinales para financiar maquinaria",
      description:
        "Costureras de Terrassa ofrecen retornos en prendas personalizadas a cambio de inversión comunitaria.",
      author: "Colectivo Aguja Norte",
      stats: "1.200 aportantes en 48 horas",
      accent: "linear-gradient(120deg, #22c55e, #0ea5e9)",
    },
    trends: [
      {
        id: "economia-1",
        rank: 1,
        context: "Mercados locales",
        topic: "Monedas de barrio",
        description:
          "Comerciantes de Sevilla celebran diez años de la moneda Giralda.",
        activity: "15,4 mil publicaciones",
        contributor: "Impulsado por @MercadoTriana",
      },
      {
        id: "economia-2",
        rank: 2,
        context: "Trabajo",
        topic: "Reparto de beneficios",
        description:
          "Panaderías familiares explican cómo reparten dividendos entre empleados.",
        activity: "13,1 mil publicaciones",
        contributor: "Experiencia compartida por Sonia · Maestra panadera",
      },
      {
        id: "economia-3",
        rank: 3,
        context: "Innovación",
        topic: "Comunidades energéticas",
        description:
          "Agricultores, instaladores y vecinos muestran cómo reducen la factura eléctrica.",
        activity: "11,3 mil publicaciones",
        contributor: "Documentado por @EnergiaDeTodos",
      },
      {
        id: "economia-4",
        rank: 4,
        context: "Autónomos",
        topic: "Cuotas flexibles",
        description:
          "Diseñadoras y fontaneros comentan cambios en la base de cotización.",
        activity: "8,7 mil publicaciones",
        contributor: "Mesa en directo de Víctor · Gestor laboral",
      },
      {
        id: "economia-5",
        rank: 5,
        context: "Inversión ciudadana",
        topic: "Bonos verdes comunitarios",
        description:
          "Plataformas cooperativas financian cubiertas solares en colegios públicos.",
        activity: "7,9 mil publicaciones",
        contributor: "Impulso de @EscuelasSolares",
      },
    ],
  },
  deportes: {
    spotlight: {
      id: "spotlight-deportes",
      label: "Deportes · Crónica fan",
      title: "Peñas femeninas de fútbol sala retransmiten su propio torneo",
      description:
        "Once equipos autogestionados emiten desde sus móviles y comparten estadísticas en directo.",
      author: "Colectivo FutSal Somos Todas",
      stats: "65.000 visualizaciones acumuladas",
      accent: "linear-gradient(120deg, #f97316, #ef4444)",
    },
    trends: [
      {
        id: "deportes-1",
        rank: 1,
        context: "Tendencia",
        topic: "Final de liga vecinal",
        description:
          "Narradores amateurs narran el gol decisivo del Atlético La Latina.",
        activity: "26,8 mil publicaciones",
        contributor: "Narrado por @RadioBarrioSur",
      },
      {
        id: "deportes-2",
        rank: 2,
        context: "En directo",
        topic: "Ruta ciclista solidaria",
        description:
          "Ciclistas aficionados transmiten su trayecto Zaragoza-Pirineos para recaudar fondos.",
        activity: "18,1 mil publicaciones",
        contributor: "Coordinado por Irene · Bombera voluntaria",
      },
      {
        id: "deportes-3",
        rank: 3,
        context: "Tendencia",
        topic: "Cantera femenina",
        description:
          "Familias y entrenadoras celebran el ascenso del Club Miraflores.",
        activity: "14,6 mil publicaciones",
        contributor: "Crónicas de @PadresEnLaBanda",
      },
      {
        id: "deportes-4",
        rank: 4,
        context: "Debate",
        topic: "Horarios de pabellones",
        description:
          "Clubes escolares piden ampliar el acceso nocturno con testimonios de jugadoras.",
        activity: "9,8 mil publicaciones",
        contributor: "Foro organizado por Diego · Entrenador juvenil",
      },
      {
        id: "deportes-5",
        rank: 5,
        context: "Afición",
        topic: "Liga de barrio fantasy",
        description:
          "Usuarios publican estadísticas colaborativas de su liga virtual semanal.",
        activity: "8,2 mil publicaciones",
        contributor: "Tablón gestionado por @FantasyDistrito",
      },
    ],
  },
  cultura: {
    spotlight: {
      id: "spotlight-cultura",
      label: "Cultura · Escenario abierto",
      title: "Teatro comunitario ocupa la antigua fábrica de harinas",
      description:
        "Actrices amateurs y asociaciones de memoria histórica estrenan obra sobre el barrio obrero.",
      author: "Colectivo Escena Molino",
      stats: "Estreno cofinanciado por 620 vecinos",
      accent: "linear-gradient(120deg, #ec4899, #8b5cf6)",
    },
    trends: [
      {
        id: "cultura-1",
        rank: 1,
        context: "Tendencia",
        topic: "Festival de cine barrial",
        description:
          "Directorxs independientes proyectan cortos grabados con móviles.",
        activity: "16,5 mil publicaciones",
        contributor: "Curado por @PantallasDeBarrio",
      },
      {
        id: "cultura-2",
        rank: 2,
        context: "Recomendación",
        topic: "Club de lectura virtual",
        description:
          "Bibliotecarias y estudiantes analizan novelas latinoamericanas.",
        activity: "13,4 mil publicaciones",
        contributor: "Moderado por Carla · Docente de Lengua",
      },
      {
        id: "cultura-3",
        rank: 3,
        context: "Música",
        topic: "Jam session en terrazas",
        description:
          "Músicos autodidactas retransmiten conciertos colaborativos al atardecer.",
        activity: "11,1 mil publicaciones",
        contributor: "Iniciativa de @SuenaEnMiPlaza",
      },
      {
        id: "cultura-4",
        rank: 4,
        context: "Arte urbano",
        topic: "Murales por la memoria",
        description:
          "Artistas barriales documentan murales participativos en Málaga.",
        activity: "8,9 mil publicaciones",
        contributor: "Archivo abierto por Dani · Fotógrafo comunitario",
      },
      {
        id: "cultura-5",
        rank: 5,
        context: "Podcast",
        topic: "Historias de mi portal",
        description:
          "Vecinas cuentan anécdotas del edificio y recuperan su archivo familiar.",
        activity: "6,8 mil publicaciones",
        contributor: "Grabado por Silvia · Podcaster autodidacta",
      },
    ],
  },
  internacional: {
    spotlight: {
      id: "spotlight-internacional",
      label: "Internacional · Relato ciudadano",
      title: "Colectivos migrantes coordinan red de apoyo en Lisboa",
      description:
        "Personas cuidadoras organizan un mapa colaborativo con alojamiento temporal y asesoría legal.",
      author: "Red Ibérica de Cuidados",
      stats: "Más de 50 historias compartidas hoy",
      accent: "linear-gradient(120deg, #0ea5e9, #38bdf8)",
    },
    trends: [
      {
        id: "internacional-1",
        rank: 1,
        context: "Tendencia",
        topic: "#MercadosSolidarios",
        description:
          "Organizaciones vecinales en Montevideo organizan ferias de trueque con relatores locales.",
        activity: "21,2 mil publicaciones",
        contributor: "Coordinado por @TejiendoSur",
      },
      {
        id: "internacional-2",
        rank: 2,
        context: "Actualidad",
        topic: "Elecciones municipales en Lisboa",
        description:
          "Periodistas independientes y taxistas informan sobre participación de barrios periféricos.",
        activity: "17,9 mil publicaciones",
        contributor: "Cobertura abierta por Joana · Cronista comunitaria",
      },
      {
        id: "internacional-3",
        rank: 3,
        context: "Tendencia",
        topic: "Escuelas bilingües en Quito",
        description:
          "Docentes y familias migrantes comparten recursos para nuevas aulas interculturales.",
        activity: "12,2 mil publicaciones",
        contributor: "Impulsado por @AulasQueAcogen",
      },
      {
        id: "internacional-4",
        rank: 4,
        context: "Historias",
        topic: "Cocinas comunitarias en Atenas",
        description:
          "Voluntarias publican recetas y necesidades de sus centros de apoyo.",
        activity: "9,5 mil publicaciones",
        contributor: "Colectivo Cocina Pnyka",
      },
      {
        id: "internacional-5",
        rank: 5,
        context: "Debate",
        topic: "Transporte público en Berlín",
        description:
          "Pasajeras, conductores y makers analizan la ampliación de carriles bici.",
        activity: "8,3 mil publicaciones",
        contributor: "Moderado por Malik · Ingeniero ciudadano",
      },
    ],
  },
};

const communityVoices = [
  {
    id: "voice-1",
    name: "María Ruiz",
    handle: "@MariaCuenta",
    bio: "Crónicas desde los mercados municipales de Sevilla.",
    accent: "linear-gradient(135deg, #2563eb, #60a5fa)",
  },
  {
    id: "voice-2",
    name: "Raúl Pacheco",
    handle: "@ReporteroKM0",
    bio: "Bombero voluntario que retransmite emergencias y prevención.",
    accent: "linear-gradient(135deg, #f97316, #fb7185)",
  },
  {
    id: "voice-3",
    name: "Sandra Delgado",
    handle: "@NotasDeTeatro",
    bio: "Dramaturga amateur que abre ensayos comunitarios.",
    accent: "linear-gradient(135deg, #a855f7, #6366f1)",
  },
  {
    id: "voice-4",
    name: "Óscar Benítez",
    handle: "@HuertoEnAzotea",
    bio: "Tips diarios para cultivar verduras en edificios altos.",
    accent: "linear-gradient(135deg, #22c55e, #14b8a6)",
  },
];

const livePanels = [
  {
    id: "live-1",
    title: "Mesa abierta sobre transporte público",
    meta: "Hoy · 20:00 · Organiza Asociación Barrio Circular",
  },
  {
    id: "live-2",
    title: "Asamblea virtual de cooperativas energéticas",
    meta: "Mañana · 18:30 · Conecta @EnergiaDeTodos",
  },
  {
    id: "live-3",
    title: "Cobertura colaborativa del temporal en Girona",
    meta: "En directo · Sala de radioaficionadas",
  },
];

const collaborativeLists = [
  {
    id: "list-1",
    title: "Historias que conmueven",
    description: "Recopilación diaria de relatos ciudadanos recomendados.",
  },
  {
    id: "list-2",
    title: "Reportajes DIY",
    description: "Guías para montar tu propio set de cobertura móvil.",
  },
];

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

  const activeTimeline = useMemo(
    () => exploreTimelines[activeTab] ?? exploreTimelines["para-ti"],
    [activeTab]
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

  return (
    <div className={`${layoutStyles.page} ${styles.explorePage}`}>
      <div className={`${layoutStyles.layout} ${styles.exploreLayout}`}>
        <aside className={layoutStyles.sidebar}>
          <div className={layoutStyles.brand}>
            <i className="fa-solid fa-newspaper" aria-hidden="true"></i>
            <span>Noticias 24/7</span>
          </div>
          <nav aria-label="Secciones principales">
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
                      onClick={() => handleNavigate(item.label)}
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
            className={`${layoutStyles.navItem} ${layoutStyles.logoutButton}`.trim()}
            onClick={handleLogout}
          >
            <i
              className="fa-solid fa-arrow-right-from-bracket"
              aria-hidden="true"
            ></i>
            <span>Cerrar sesión</span>
          </button>
        </aside>

        <div className={styles.contentArea}>
          <section className={styles.exploreFeed} aria-label="Descubrimiento">
            <div className={styles.scrollArea}>
              <header className={styles.pageHeader}>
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

              <div className={styles.timeline}>
                <div className={styles.mainColumn}>
                  <article className={styles.spotlight}>
                    <header className={styles.spotlightHeader}>
                      <span className={styles.spotlightLabel}>
                        {activeTimeline.spotlight.label}
                      </span>
                      <span className={styles.spotlightBadge}>Destacado</span>
                    </header>
                    <h2 className={styles.spotlightTitle}>
                      {activeTimeline.spotlight.title}
                    </h2>
                    <p className={styles.spotlightDescription}>
                      {activeTimeline.spotlight.description}
                    </p>
                    <footer className={styles.spotlightFooter}>
                      <span>{activeTimeline.spotlight.author}</span>
                      <span>{activeTimeline.spotlight.stats}</span>
                    </footer>
                    <span
                      className={styles.spotlightHalo}
                      aria-hidden="true"
                      style={{ "--spotlight-accent": activeTimeline.spotlight.accent }}
                    ></span>
                  </article>

                  <section
                    className={styles.trendSection}
                    aria-label="Temas destacados"
                  >
                    <ul className={styles.trendList}>
                      {activeTimeline.trends.map((trend) => (
                        <li key={trend.id} className={styles.trendItem}>
                          <div className={styles.trendRank} aria-hidden="true">
                            {trend.rank}
                          </div>
                          <div className={styles.trendText}>
                            <span className={styles.trendContext}>{trend.context}</span>
                            <span className={styles.trendTopic}>{trend.topic}</span>
                            <p className={styles.trendDescription}>{trend.description}</p>
                            <div className={styles.trendMeta}>
                              <span>{trend.activity}</span>
                              <span>{trend.contributor}</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            className={styles.trendAction}
                            aria-label={`Ver opciones para ${trend.topic}`}
                          >
                            <i className="fa-solid fa-ellipsis" aria-hidden="true"></i>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <button type="button" className={styles.showMore}>
                      Mostrar más
                    </button>
                  </section>
                </div>
              </div>
            </div>
          </section>

          <aside className={styles.rightRail} aria-label="Comunidad">
            <section className={styles.panel}>
              <h2 className={styles.panelTitle}>Creadoras destacadas</h2>
              <p className={styles.panelSubtitle}>
                Voces ciudadanas que informan a pie de calle.
              </p>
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

            <section className={styles.panel}>
              <h2 className={styles.panelTitle}>Listas colaborativas</h2>
              <ul className={styles.listCollection}>
                {collaborativeLists.map((list) => (
                  <li key={list.id} className={styles.listItem}>
                    <span className={styles.listTitle}>{list.title}</span>
                    <p className={styles.listDescription}>{list.description}</p>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
