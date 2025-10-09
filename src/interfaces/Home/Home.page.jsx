import { useEffect, useMemo, useRef, useState } from "react";

import styles from "./Home.module.css";
import { Post } from "../../components/Post";
import { formatRelativeTime } from "../../shared/utils/date";
import {
  createPost,
  createPostComment,
  listPosts,
} from "./home.api";

const NAV_ITEMS = [
  { icon: "fa-solid fa-house", label: "Inicio" },
  { icon: "fa-solid fa-hashtag", label: "Explorar" },
  { icon: "fa-regular fa-bell", label: "Notificaciones" }, // esta suele estar OK en free
  { icon: "fa-regular fa-envelope", label: "Mensajes" }, // OK en free
  { icon: "fa-regular fa-bookmark", label: "Guardados" }, // OK en free
  { icon: "fa-solid fa-rectangle-list", label: "Listas" }, // antes: regular (no free)
  { icon: "fa-solid fa-user", label: "Perfil" }, // antes: regular (no free)
  { icon: "fa-solid fa-ellipsis", label: "Más" },
];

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
        category: "Consumo",
        headline: "La inflación de los alimentos encadena tres meses a la baja",
        meta: "IPC general en 2,8%",
      },
    ],
    trendsTitle: "Tendencias de última hora",
    trends: [
      {
        id: "actualidad-t1",
        context: "Tendencia en Sociedad",
        topic: "Huelga ferroviaria",
        meta: "12,7 mil publicaciones",
      },
      {
        id: "actualidad-t2",
        context: "Tendencia en Ciencia",
        topic: "Vacuna universal",
        meta: "8,6 mil publicaciones",
      },
      {
        id: "actualidad-t3",
        context: "Tendencia en Tiempo",
        topic: "Ola de calor",
        meta: "19,4 mil publicaciones",
      },
      {
        id: "actualidad-t4",
        context: "Tendencia en Sociedad",
        topic: "Jornada laboral de 4 días",
        meta: "21,3 mil publicaciones",
      },
    ],
  },
  politica: {
    heading: "Panorama político",
    highlights: [
      {
        id: "politica-1",
        category: "Congreso",
        title: "Los grupos negocian las enmiendas a la reforma electoral",
        summary:
          "El acuerdo se centra en garantizar el voto por correo y simplificar el escrutinio exterior.",
        meta: "La Razón · Hace 18 minutos",
        stats: "4,8 mil seguimientos",
        accent: "linear-gradient(135deg, #ef4444, #f97316)",
        icon: "fa-solid fa-scale-balanced",
      },
      {
        id: "politica-2",
        category: "Comunidades",
        title: "Las autonomías pactan un fondo común para financiación sanitaria",
        summary:
          "Se estudiará un reparto ligado al envejecimiento y la dispersión geográfica.",
        meta: "El Periódico · Hace 41 minutos",
        stats: "2,6 mil menciones",
        accent: "linear-gradient(135deg, #facc15, #f97316)",
        icon: "fa-solid fa-handshake-angle",
      },
    ],
    digestTitle: "Movimientos clave",
    digest: [
      {
        id: "politica-d1",
        category: "Senado",
        headline: "Comparecencia extraordinaria sobre financiación autonómica",
        meta: "Miércoles 17:00 h",
      },
      {
        id: "politica-d2",
        category: "Partidos",
        headline: "Los partidos ultiman candidaturas europeas",
        meta: "5 listas confirmadas",
      },
      {
        id: "politica-d3",
        category: "Tribunales",
        headline: "El Constitucional admite a trámite el recurso sobre la ley audiovisual",
        meta: "Resolución en otoño",
      },
    ],
    trendsTitle: "Tendencias políticas",
    trends: [
      {
        id: "politica-t1",
        context: "Tendencia en Congreso",
        topic: "Ley electoral",
        meta: "9,8 mil publicaciones",
      },
      {
        id: "politica-t2",
        context: "Tendencia en Partidos",
        topic: "Primarias abiertas",
        meta: "6,4 mil publicaciones",
      },
      {
        id: "politica-t3",
        context: "Tendencia en Senado",
        topic: "Fondo sanitario",
        meta: "4,7 mil publicaciones",
      },
      {
        id: "politica-t4",
        context: "Tendencia en Justicia",
        topic: "Tribunal Constitucional",
        meta: "11,2 mil publicaciones",
      },
    ],
  },
  economia: {
    heading: "Economía y empresa",
    highlights: [
      {
        id: "economia-1",
        category: "Mercados",
        title: "El IBEX 35 encadena cuatro sesiones al alza impulsado por la banca",
        summary:
          "Los valores financieros lideran las subidas tras los últimos resultados trimestrales.",
        meta: "Expansión · Hace 22 minutos",
        stats: "3,9 mil inversores atentos",
        accent: "linear-gradient(135deg, #0ea5e9, #38bdf8)",
        icon: "fa-solid fa-chart-line",
      },
      {
        id: "economia-2",
        category: "Empleo",
        title: "El paro registra su mayor descenso en abril desde 2008",
        summary:
          "La afiliación suma 130.000 nuevos trabajadores con especial empuje en servicios.",
        meta: "Cinco Días · Hace 1 hora",
        stats: "2,2 mil análisis",
        accent: "linear-gradient(135deg, #22c55e, #4ade80)",
        icon: "fa-solid fa-briefcase",
      },
    ],
    digestTitle: "Datos imprescindibles",
    digest: [
      {
        id: "economia-d1",
        category: "Banca",
        headline: "El BCE mantiene los tipos pero abre la puerta a recortes",
        meta: "Decisión unánime",
      },
      {
        id: "economia-d2",
        category: "Startups",
        headline: "Las rondas de inversión crecen un 15% en el primer trimestre",
        meta: "420 millones de euros",
      },
      {
        id: "economia-d3",
        category: "Consumo",
        headline: "El gasto en turismo supera los niveles prepandemia",
        meta: "56% visitantes internacionales",
      },
    ],
    trendsTitle: "Tendencias económicas",
    trends: [
      {
        id: "economia-t1",
        context: "Tendencia en Mercados",
        topic: "IBEX",
        meta: "17,5 mil publicaciones",
      },
      {
        id: "economia-t2",
        context: "Tendencia en Empleo",
        topic: "Datos paro",
        meta: "13,2 mil publicaciones",
      },
      {
        id: "economia-t3",
        context: "Tendencia en Empresas",
        topic: "Startups españolas",
        meta: "9,1 mil publicaciones",
      },
      {
        id: "economia-t4",
        context: "Tendencia en Consumo",
        topic: "Turismo nacional",
        meta: "7,8 mil publicaciones",
      },
    ],
  },
  deportes: {
    heading: "Deportes que marcan la jornada",
    highlights: [
      {
        id: "deportes-1",
        category: "Fútbol",
        title: "El derbi madrileño define la carrera por LaLiga",
        summary:
          "Atlético y Real Madrid se miden en el Metropolitano con solo dos puntos de diferencia.",
        meta: "Marca · Hace 15 minutos",
        stats: "58,4 mil espectadores previstos",
        accent: "linear-gradient(135deg, #f59e0b, #f97316)",
        icon: "fa-solid fa-futbol",
      },
      {
        id: "deportes-2",
        category: "Baloncesto",
        title: "El Barcelona asegura el factor pista en los playoffs de la Euroliga",
        summary:
          "El club blaugrana vence a Olimpia Milán y confirma su mejor racha del curso.",
        meta: "Gigantes · Hace 44 minutos",
        stats: "3,7 mil reacciones",
        accent: "linear-gradient(135deg, #8b5cf6, #6366f1)",
        icon: "fa-solid fa-basketball",
      },
    ],
    digestTitle: "Marcadores destacados",
    digest: [
      {
        id: "deportes-d1",
        category: "Tenis",
        headline: "Alcaraz avanza a semifinales del Masters 1000 de Roma",
        meta: "2 sets a 0",
      },
      {
        id: "deportes-d2",
        category: "Ciclismo",
        headline: "El Giro afronta su etapa reina con final en alto",
        meta: "Transmisión 15:45 h",
      },
      {
        id: "deportes-d3",
        category: "Balonmano",
        headline: "Las Guerreras sellan billete para el Mundial",
        meta: "Global 62-54",
      },
    ],
    trendsTitle: "Tendencias deportivas",
    trends: [
      {
        id: "deportes-t1",
        context: "Tendencia en Fútbol",
        topic: "Derbi madrileño",
        meta: "66,2 mil publicaciones",
      },
      {
        id: "deportes-t2",
        context: "Tendencia en Tenis",
        topic: "Alcaraz",
        meta: "41,9 mil publicaciones",
      },
      {
        id: "deportes-t3",
        context: "Tendencia en Baloncesto",
        topic: "Euroliga",
        meta: "23,4 mil publicaciones",
      },
      {
        id: "deportes-t4",
        context: "Tendencia en Motor",
        topic: "Gran Premio Cataluña",
        meta: "18,6 mil publicaciones",
      },
    ],
  },
  cultura: {
    heading: "Cultura y entretenimiento",
    highlights: [
      {
        id: "cultura-1",
        category: "Cine",
        title: "El cine español arrasa en Cannes con dos premios del jurado",
        summary:
          "Las producciones independientes lideran la alfombra roja con historias de memoria histórica.",
        meta: "Fotogramas · Hace 33 minutos",
        stats: "4,1 mil reseñas",
        accent: "linear-gradient(135deg, #ec4899, #f472b6)",
        icon: "fa-solid fa-film",
      },
      {
        id: "cultura-2",
        category: "Música",
        title: "Un festival boutique en Valencia agota entradas en 48 horas",
        summary:
          "La programación combina artistas emergentes con iconos del indie nacional.",
        meta: "Rolling Stone · Hace 58 minutos",
        stats: "2,9 mil entradas vendidas",
        accent: "linear-gradient(135deg, #f472b6, #fb7185)",
        icon: "fa-solid fa-music",
      },
    ],
    digestTitle: "Imprescindibles de hoy",
    digest: [
      {
        id: "cultura-d1",
        category: "Literatura",
        headline: "Una novela histórica lidera las ventas tras Sant Jordi",
        meta: "Edición número 12",
      },
      {
        id: "cultura-d2",
        category: "Teatro",
        headline: "Un clásico de Lorca regresa al CDN con nueva puesta en escena",
        meta: "Críticas sobresalientes",
      },
      {
        id: "cultura-d3",
        category: "Arte",
        headline: "El Prado inaugura una exposición inmersiva sobre Velázquez",
        meta: "Aforo limitado",
      },
    ],
    trendsTitle: "Tendencias culturales",
    trends: [
      {
        id: "cultura-t1",
        context: "Tendencia en Cine",
        topic: "Cannes",
        meta: "14,5 mil publicaciones",
      },
      {
        id: "cultura-t2",
        context: "Tendencia en Música",
        topic: "Festival Valencia",
        meta: "9,3 mil publicaciones",
      },
      {
        id: "cultura-t3",
        context: "Tendencia en Literatura",
        topic: "Sant Jordi",
        meta: "6,1 mil publicaciones",
      },
      {
        id: "cultura-t4",
        context: "Tendencia en Arte",
        topic: "Velázquez inmersivo",
        meta: "4,9 mil publicaciones",
      },
    ],
  },
  internacional: {
    heading: "Mirada internacional",
    highlights: [
      {
        id: "internacional-1",
        category: "Europa",
        title: "Bruselas impulsa un pacto energético para frenar los precios del gas",
        summary:
          "La propuesta incluye compras conjuntas y límites temporales a las tarifas mayoristas.",
        meta: "Politico EU · Hace 20 minutos",
        stats: "5,3 mil menciones",
        accent: "linear-gradient(135deg, #38bdf8, #818cf8)",
        icon: "fa-solid fa-earth-europe",
      },
      {
        id: "internacional-2",
        category: "Latinoamérica",
        title: "México y Chile acuerdan una agenda climática compartida",
        summary:
          "Los países firman compromisos para proteger sus costas y acelerar la transición energética.",
        meta: "El País América · Hace 47 minutos",
        stats: "2,8 mil compartidos",
        accent: "linear-gradient(135deg, #0ea5e9, #0f172a)",
        icon: "fa-solid fa-seedling",
      },
    ],
    digestTitle: "Lo que ocurre en el mundo",
    digest: [
      {
        id: "internacional-d1",
        category: "Estados Unidos",
        headline: "El Senado debate nuevas medidas sobre privacidad digital",
        meta: "Votación esta noche",
      },
      {
        id: "internacional-d2",
        category: "Asia",
        headline: "Japón anuncia un plan de impulso a la robótica industrial",
        meta: "Inversión récord",
      },
      {
        id: "internacional-d3",
        category: "África",
        headline: "Un corredor logístico conectará el Sahel con el Mediterráneo",
        meta: "Inicio de obras en junio",
      },
    ],
    trendsTitle: "Tendencias globales",
    trends: [
      {
        id: "internacional-t1",
        context: "Tendencia en Diplomacia",
        topic: "Cumbre climática",
        meta: "22,4 mil publicaciones",
      },
      {
        id: "internacional-t2",
        context: "Tendencia en Economía",
        topic: "Precio del gas",
        meta: "17,8 mil publicaciones",
      },
      {
        id: "internacional-t3",
        context: "Tendencia en Tecnología",
        topic: "Robótica japonesa",
        meta: "11,5 mil publicaciones",
      },
      {
        id: "internacional-t4",
        context: "Tendencia en Medio ambiente",
        topic: "Acuerdo México-Chile",
        meta: "9,6 mil publicaciones",
      },
    ],
  },
};

const CURRENT_USER = {
  displayName: "Redacción 24/7",
  handle: "@tu_redaccion",
  initials: "TU",
};

function SubscriptionBar({
  items,
  activeId,
  onToggle,
  onOpenAll,
}) {
  if (!items?.length) {
    return (
      <div className={styles.subscriptionBar}>
        <div className={styles.subscriptionScroll}>
          <span className={styles.subscriptionEmpty}>
            Aún no sigues a ningún medio.
          </span>
        </div>
        <button
          type="button"
          className={styles.subscriptionAllButton}
          onClick={onOpenAll}
        >
          <i className="fa-solid fa-rectangle-list" aria-hidden="true"></i>
          <span>Suscripciones</span>
        </button>
      </div>
    );
  }

  return (
    <div className={styles.subscriptionBar}>
      <div className={styles.subscriptionScroll}>
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              className={`${styles.subscriptionItem} ${
                isActive ? styles.subscriptionItemActive : ""
              }`.trim()}
              aria-pressed={isActive}
              onClick={() => onToggle?.(item.id)}
            >
              <span className={styles.subscriptionAvatar} aria-hidden="true">
                {item.initials}
              </span>
              <span className={styles.subscriptionLabel} title={item.displayName}>
                {item.displayName}
              </span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        className={styles.subscriptionAllButton}
        onClick={onOpenAll}
      >
        <i className="fa-solid fa-rectangle-list" aria-hidden="true"></i>
        <span>Suscripciones</span>
      </button>
    </div>
  );
}

function decorateComment(comment, currentNow) {
  return {
    ...comment,
    time: formatRelativeTime(comment.postedAt, { now: currentNow }),
    replies: (comment.replies ?? []).map((reply) => ({
      ...reply,
      time: formatRelativeTime(reply.postedAt, { now: currentNow }),
    })),
  };
}

function decoratePost(post, currentNow) {
  return {
    ...post,
    time: formatRelativeTime(post.postedAt, { now: currentNow }),
    comments: (post.comments ?? []).map((comment) =>
      decorateComment(comment, currentNow)
    ),
  };
}

export default function HomePage({ onLogout } = {}) {
  const [postCollection, setPostCollection] = useState([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [postsError, setPostsError] = useState(null);
  const [timeReference, setTimeReference] = useState(() => Date.now());
  const [isPublishingPost, setIsPublishingPost] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isSubmittingInlineComment, setIsSubmittingInlineComment] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [contentValue, setContentValue] = useState("");
  const [contentError, setContentError] = useState(false);
  const [mediaItems, setMediaItems] = useState([]);
  const [linkItems, setLinkItems] = useState([]);
  const [isAddingLink, setIsAddingLink] = useState(false);
  const [linkValue, setLinkValue] = useState("");
  const [attachmentError, setAttachmentError] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [commentComposerPostId, setCommentComposerPostId] = useState(null);
  const [commentValue, setCommentValue] = useState("");
  const [activeNav, setActiveNav] = useState("Inicio");
  const [activeExploreTab, setActiveExploreTab] = useState(exploreTabs[0].id);
  const inlineComposerRef = useRef(null);
  const [inlineCommentValue, setInlineCommentValue] = useState("");
  const [isInlineComposerVisible, setInlineComposerVisible] = useState(true);
  const fileInputRef = useRef(null);
  const [topicValue, setTopicValue] = useState("");
  const [activeSubscriptionId, setActiveSubscriptionId] = useState(null);

  const posts = useMemo(
    () => postCollection.map((post) => decoratePost(post, timeReference)),
    [postCollection, timeReference]
  );
  const selectedPost = posts.find((post) => post.id === selectedPostId) ?? null;
  const selectedPostRaw =
    postCollection.find((post) => post.id === selectedPostId) ?? null;
  const commentComposerPost =
    posts.find((post) => post.id === commentComposerPostId) ?? null;
  const commentComposerPostRaw =
    postCollection.find((post) => post.id === commentComposerPostId) ?? null;

  const subscriptions = useMemo(() => {
    const map = new Map();

    postCollection.forEach((entry) => {
      const key = entry.handle ?? entry.displayName ?? entry.id;
      if (!key || map.has(key)) {
        return;
      }

      const initials = entry.initials
        ? entry.initials
        : (entry.displayName ?? "?").slice(0, 2).toUpperCase();

      map.set(key, {
        id: key,
        displayName: entry.displayName ?? entry.handle ?? "Cuenta",
        handle: entry.handle ?? null,
        initials,
      });
    });

    return Array.from(map.values());
  }, [postCollection]);

  const activeSubscription = useMemo(
    () => subscriptions.find((item) => item.id === activeSubscriptionId) ?? null,
    [subscriptions, activeSubscriptionId]
  );

  const timelinePosts = useMemo(() => {
    if (!activeSubscriptionId) {
      return posts;
    }

    return posts.filter((post) => {
      const key = post.handle ?? post.displayName ?? post.id;
      return key === activeSubscriptionId;
    });
  }, [posts, activeSubscriptionId]);

  const isHomeActive = activeNav === "Inicio";
  const isExploreActive = activeNav === "Explorar";
  const activeExploreContent =
    exploreContentByTab[activeExploreTab] ?? exploreContentByTab["para-ti"];

  useEffect(() => {
    let isActive = true;

    const loadPosts = async () => {
      setIsLoadingPosts(true);
      setPostsError(null);

      try {
        const data = await listPosts();
        if (!isActive) {
          return;
        }

        setPostCollection(data);
        setTimeReference(Date.now());
      } catch (error) {
        if (!isActive) {
          return;
        }

        console.error("Error al cargar las noticias", error);
        setPostsError("No se pudieron cargar las noticias. Inténtalo de nuevo más tarde.");
      } finally {
        if (isActive) {
          setIsLoadingPosts(false);
        }
      }
    };

    loadPosts();

    return () => {
      isActive = false;
    };
  }, []);

  const handleOpenCommentComposer = (post) => {
    if (!post) {
      return;
    }

    if (post.id === selectedPostId && isInlineComposerVisible) {
      inlineComposerRef.current?.focus();
      return;
    }

    setCommentComposerPostId(post.id);
    setCommentValue("");
  };

  const handleCloseCommentComposer = () => {
    setIsSubmittingComment(false);
    setCommentComposerPostId(null);
    setCommentValue("");
  };

  const handleNavClick = (label) => {
    if (label === "Inicio" || label === "Explorar") {
      setActiveNav(label);
      return;
    }

    console.info(`La sección ${label} estará disponible próximamente.`);
  };

  const handleSubmitComment = async (event) => {
    event.preventDefault();

    const trimmed = commentValue.trim();
    if (!trimmed || !commentComposerPostRaw) {
      return;
    }

    setIsSubmittingComment(true);

    try {
      const newComment = await createPostComment(commentComposerPostRaw.id, {
        text: trimmed,
      });

      setPostCollection((previous) =>
        previous.map((post) =>
          post.id === commentComposerPostRaw.id
            ? {
                ...post,
                comments: [...(post.comments ?? []), newComment],
                stats: post.stats
                  ? {
                      ...post.stats,
                      replies: (post.stats.replies ?? 0) + 1,
                    }
                  : post.stats,
              }
            : post
        )
      );

      setTimeReference(Date.now());
      handleCloseCommentComposer();
    } catch (error) {
      console.error("Error al enviar el comentario", error);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    if (typeof onLogout === "function") {
      onLogout();
    }
  };

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsPublishingPost(false);
    setIsModalOpen(false);
    setContentValue("");
    setContentError(false);
    setTopicValue("");
    setMediaItems((previous) => {
      previous.forEach((item) => {
        if (item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
      });
      return [];
    });
    setLinkItems([]);
    setIsAddingLink(false);
    setLinkValue("");
    setAttachmentError(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSelectPost = (post) => {
    setSelectedPostId(post?.id ?? null);
  };

  const handleClosePostDetail = () => {
    setSelectedPostId(null);
    handleCloseCommentComposer();
    setInlineCommentValue("");
    setInlineComposerVisible(true);
  };

  const handleAddMediaClick = () => {
    fileInputRef.current?.click();
  };

  const handleFilesSelected = (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const acceptedFiles = files.filter(
      (file) => file.type.startsWith("image/") || file.type.startsWith("video/")
    );

    if (!acceptedFiles.length) {
      event.target.value = "";
      return;
    }

    setMediaItems((previous) => [
      ...previous,
      ...acceptedFiles.map((file, index) => ({
        id: `${Date.now()}-${index}`,
        name: file.name,
        type: file.type.startsWith("video") ? "video" : "image",
        previewUrl: URL.createObjectURL(file),
      })),
    ]);

    event.target.value = "";
    setAttachmentError(false);
  };

  const handleToggleLinkInput = () => {
    setIsAddingLink((previous) => !previous);
    setLinkValue("");
  };

  const handleAddLink = () => {
    const value = linkValue.trim();
    if (!value) {
      return;
    }

    setLinkItems((previous) => [
      ...previous,
      {
        id: `${Date.now()}-${previous.length}`,
        url: value,
      },
    ]);
    setLinkValue("");
    setIsAddingLink(false);
    setAttachmentError(false);
  };

  const handleRemoveAttachment = (collection, id) => {
    if (collection === "media") {
      setMediaItems((previous) => {
        const removed = previous.find((item) => item.id === id);
        if (removed?.previewUrl) {
          URL.revokeObjectURL(removed.previewUrl);
        }
        return previous.filter((item) => item.id !== id);
      });
    } else {
      setLinkItems((previous) => previous.filter((item) => item.id !== id));
    }
  };

  const handleToggleSubscription = (subscriptionId) => {
    setActiveSubscriptionId((current) =>
      current === subscriptionId ? null : subscriptionId
    );
  };

  const handleOpenSubscriptionsPanel = () => {
    console.info("Abrir listado completo de suscripciones");
  };

  const hasAttachments = mediaItems.length > 0 || linkItems.length > 0;
  const canPublish = Boolean(contentValue.trim()) && hasAttachments;

  useEffect(() => {
    if (!isHomeActive) {
      setSelectedPostId(null);
      handleCloseCommentComposer();
    }
  }, [isHomeActive]);

  useEffect(() => {
    setInlineCommentValue("");
    setInlineComposerVisible(true);
    setIsSubmittingInlineComment(false);
  }, [selectedPostId]);

  const handleInlineCommentSubmit = async (submittedValue, post) => {
    const trimmed = (submittedValue ?? "").trim();
    const targetPostId = post?.id ?? selectedPostRaw?.id ?? null;

    if (!trimmed || !targetPostId) {
      return;
    }

    setIsSubmittingInlineComment(true);

    try {
      const newComment = await createPostComment(targetPostId, {
        text: trimmed,
      });

      setPostCollection((previous) =>
        previous.map((entry) =>
          entry.id === targetPostId
            ? {
                ...entry,
                comments: [...(entry.comments ?? []), newComment],
                stats: entry.stats
                  ? {
                      ...entry.stats,
                      replies: (entry.stats.replies ?? 0) + 1,
                    }
                  : entry.stats,
              }
            : entry
        )
      );

      setTimeReference(Date.now());
    } catch (error) {
      console.error("Error al enviar el comentario", error);
    } finally {
      setIsSubmittingInlineComment(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const contentIsEmpty = !contentValue.trim();
    const attachmentsAreEmpty = !hasAttachments;

    if (contentIsEmpty) {
      setContentError(true);
    }

    if (attachmentsAreEmpty) {
      setAttachmentError(true);
    }

    if (contentIsEmpty || attachmentsAreEmpty) {
      return;
    }

    setContentError(false);
    setAttachmentError(false);

    setIsPublishingPost(true);

    const topic = topicValue.trim();

    const payload = {
      topic: topic || null,
      text: contentValue.trim(),
      media: mediaItems.map((item) => ({
        id: item.id,
        name: item.name,
        type: item.type,
      })),
      links: linkItems.map((item) => item.url),
    };

    try {
      const newPost = await createPost(payload);
      setPostCollection((previous) => [newPost, ...previous]);
      setTimeReference(Date.now());
      handleCloseModal();
    } catch (error) {
      console.error("Error al publicar la noticia", error);
    } finally {
      setIsPublishingPost(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <div className={styles.brand}>
            <i className="fa-solid fa-newspaper" aria-hidden="true"></i>
            Noticias 24/7
          </div>
          <nav>
            <ul className={styles.navList}>
              {NAV_ITEMS.map((item) => {
                const isActive = item.label === activeNav;
                return (
                  <li key={item.label}>
                    <button
                      type="button"
                      className={`${styles.navItem} ${
                        isActive ? styles.navItemActive : ""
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
            className={styles.postButton}
            onClick={handleOpenModal}
          >
            Añadir noticia
          </button>
          <button type="button" className={`${styles.navItem} ${styles.logoutButton}`} onClick={handleLogout}>
            <i className="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i>
            <span>Cerrar sesión</span>
          </button>
        </aside>

        <section className={styles.feed}>
          {isExploreActive ? (
            <div className={`${styles.feedTimeline} ${styles.exploreTimeline}`}>
              <div className={styles.exploreHeader}>
                <span className={styles.exploreTitle}>Explorar</span>
                <label className={styles.exploreSearch}>
                  <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                  <input
                    type="search"
                    placeholder="Buscar noticias"
                    aria-label="Buscar noticias"
                  />
                </label>
              </div>
              <div
                className={styles.exploreTabs}
                role="tablist"
                aria-label="Secciones de exploración"
              >
                {exploreTabs.map((tab) => {
                  const isActiveTab = tab.id === activeExploreTab;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActiveTab}
                      className={`${styles.exploreTab} ${
                        isActiveTab ? styles.exploreTabActive : ""
                      }`.trim()}
                      onClick={() => setActiveExploreTab(tab.id)}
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
                    {activeExploreContent.heading}
                  </h2>
                  <ul className={styles.exploreStories}>
                    {activeExploreContent.highlights.map((story) => (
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
                          style={{ '--explore-story-accent': story.accent }}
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
                      {activeExploreContent.digestTitle}
                    </h2>
                    <ul className={styles.exploreDigestList}>
                      {activeExploreContent.digest.map((item) => (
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
                      {activeExploreContent.trendsTitle}
                    </h2>
                    <ul className={styles.exploreTrendList}>
                      {activeExploreContent.trends.map((trend) => (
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
          ) : !selectedPost ? (
            <div className={styles.feedTimeline}>
              <div className={styles.feedHeader}>
                <span className={styles.feedTitle}>Inicio</span>
                <button
                  type="button"
                  className={styles.feedActionButton}
                  onClick={handleOpenModal}
                >
                  Añadir noticia
                </button>
              </div>
              <SubscriptionBar
                items={subscriptions}
                activeId={activeSubscriptionId}
                onToggle={handleToggleSubscription}
                onOpenAll={handleOpenSubscriptionsPanel}
              />
              {activeSubscription ? (
                <div className={styles.subscriptionNotice}>
                  Mostrando noticias de <strong>{activeSubscription.displayName}</strong>.
                  Pulsa de nuevo para ver todo.
                </div>
              ) : null}
              <div className={styles.feedList}>
                {isLoadingPosts ? (
                  <div className={styles.feedStatus}>Cargando noticias...</div>
                ) : postsError ? (
                  <div
                    className={`${styles.feedStatus} ${styles.feedStatusError}`.trim()}
                    role="alert"
                  >
                    {postsError}
                  </div>
                ) : timelinePosts.length > 0 ? (
                  timelinePosts.map((post) => (
                    <Post
                      key={post.id}
                      post={post}
                      onSelect={handleSelectPost}
                      onOpenReply={handleOpenCommentComposer}
                    />
                  ))
                ) : (
                  <div className={styles.feedStatus}>
                    {activeSubscription
                      ? "No hay noticias recientes de esta suscripción."
                      : "Aún no hay noticias disponibles."}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className={styles.postDetail}>
              <header className={styles.postDetailHeader}>
                <button
                  type="button"
                  className={styles.postDetailBack}
                  onClick={handleClosePostDetail}
                  aria-label="Volver al inicio"
                >
                  <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
                </button>
                <span className={styles.postDetailTitle}>Noticia</span>
                {!isInlineComposerVisible ? (
                  <button
                    type="button"
                    className={styles.postDetailReplyButton}
                    onClick={() => handleOpenCommentComposer(selectedPost)}
                  >
                    Comentar
                  </button>
                ) : null}
              </header>
              <div className={styles.postDetailContent}>
                <div className={styles.postDetailScroll}>
                  <Post
                    post={selectedPost}
                    showComments
                    onOpenReply={handleOpenCommentComposer}
                    inlineComposerRef={inlineComposerRef}
                    onComposerVisibilityChange={setInlineComposerVisible}
                    inlineCommentValue={inlineCommentValue}
                    onInlineCommentChange={setInlineCommentValue}
                    onInlineCommentSubmit={handleInlineCommentSubmit}
                    isInlineCommentSubmitting={isSubmittingInlineComment}
                  />
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {isHomeActive && commentComposerPost ? (
        <div
          className={styles.commentModalOverlay}
          role="presentation"
          onClick={handleCloseCommentComposer}
        >
          <div
            className={styles.commentModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="comment-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.commentModalHeader}>
              <span id="comment-modal-title" className={styles.commentModalTitle}>
                Responder a {commentComposerPost.displayName}
              </span>
              <button
                type="button"
                className={styles.commentModalClose}
                onClick={handleCloseCommentComposer}
                aria-label="Cerrar"
              >
                <i className="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>
            </header>
            <div className={styles.commentModalBody}>
              <div className={styles.commentModalContext}>
                <span className={styles.commentModalAvatar} aria-hidden="true">
                  {commentComposerPost.initials}
                </span>
                <div className={styles.commentModalPost}>
                  <div className={styles.commentModalMeta}>
                    <span className={styles.commentModalName}>
                      {commentComposerPost.displayName}
                    </span>
                    <span className={styles.commentModalHandle}>
                      {commentComposerPost.handle}
                    </span>
                    <span className={styles.commentModalTime}>
                      · {commentComposerPost.time}
                    </span>
                  </div>
                  <p className={styles.commentModalText}>{commentComposerPost.text}</p>
                </div>
              </div>
              <form className={styles.commentModalForm} onSubmit={handleSubmitComment}>
                <label className={styles.commentModalField}>
                  <textarea
                    value={commentValue}
                    onChange={(event) => setCommentValue(event.target.value)}
                    placeholder="Escribe tu comentario..."
                    rows={4}
                    aria-label="Escribe tu comentario"
                  ></textarea>
                </label>
                <div className={styles.commentModalActions}>
                  <button
                    type="button"
                    className={styles.commentModalSecondary}
                    onClick={handleCloseCommentComposer}
                    disabled={isSubmittingComment}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className={styles.commentModalPrimary}
                    disabled={!commentValue.trim() || isSubmittingComment}
                  >
                    {isSubmittingComment ? "Enviando..." : "Responder"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      ) : null}

      {isModalOpen ? (
        <div
          className={styles.modalOverlay}
          role="presentation"
          onClick={handleCloseModal}
        >
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-label="Añadir noticia"
            onClick={(event) => {
              event.stopPropagation();
            }}
          >
            <header className={styles.modalHeader}>
              <button
                type="button"
                className={styles.modalClose}
                aria-label="Cerrar"
                onClick={handleCloseModal}
              >
                <i className="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>
            </header>
            <form className={styles.modalForm} onSubmit={handleSubmit}>
              <div className={styles.modalComposer}>
                <span className={styles.modalComposerAvatar} aria-hidden="true">
                  {CURRENT_USER.initials}
                </span>
                <div className={styles.modalComposerFields}>
                  <div
                    className={`${styles.modalContentField} ${
                      contentError ? styles.modalContentFieldError : ""
                    }`.trim()}
                  >
                    <textarea
                      name="content"
                      placeholder="Comparte los detalles principales..."
                      rows={4}
                      value={contentValue}
                      onChange={(event) => {
                        const { value } = event.target;
                        setContentValue(value);
                        if (value.trim()) {
                          setContentError(false);
                        }
                      }}
                      aria-invalid={contentError || undefined}
                      className={styles.modalTextarea}
                    ></textarea>
                  </div>
                  <div className={styles.modalFieldFeedback}>
                    {contentError ? (
                      <span className={styles.modalError} role="alert">
                        Describe la noticia. Este campo no puede quedar vacío.
                      </span>
                    ) : (
                      <span className={styles.modalHelper}>Este campo es obligatorio.</span>
                    )}
                  </div>
                  <label className={styles.modalTopicRow}>
                    <span className={styles.modalTopicIcon} aria-hidden="true">
                      <i className="fa-solid fa-tag"></i>
                    </span>
                    <span className={styles.modalTopicText}>Temática</span>
                    <input
                      type="text"
                      name="topic"
                      value={topicValue}
                      onChange={(event) => setTopicValue(event.target.value)}
                      placeholder="Añade la temática (Ej. Política, Deportes, Tecnología)"
                      className={styles.modalTopicInput}
                    />
                  </label>
                  {isAddingLink ? (
                    <div className={styles.linkForm}>
                      <input
                        type="url"
                        value={linkValue}
                        onChange={(event) => setLinkValue(event.target.value)}
                        placeholder="Pega aquí el enlace..."
                        required
                      />
                      <div className={styles.linkActions}>
                        <button type="button" onClick={handleToggleLinkInput}>
                          Cancelar
                        </button>
                        <button type="button" onClick={handleAddLink}>
                          Añadir
                        </button>
                      </div>
                    </div>
                  ) : null}
                  {mediaItems.length > 0 || linkItems.length > 0 ? (
                    <ul className={styles.attachmentList}>
                      {mediaItems.map((item) => (
                        <li key={item.id} className={styles.attachmentItem}>
                          <div className={styles.attachmentPreview}>
                            {item.type === "video" ? (
                              <video
                                src={item.previewUrl}
                                className={styles.attachmentVideo}
                                controls
                              />
                            ) : (
                              <img
                                src={item.previewUrl}
                                alt={item.name}
                                className={styles.attachmentImage}
                              />
                            )}
                          </div>
                          <div className={styles.attachmentInfo}>
                            <span className={styles.attachmentText}>{item.name}</span>
                            <span className={styles.attachmentMeta}>
                              {item.type === "video" ? "Vídeo" : "Imagen"}
                            </span>
                          </div>
                          <button
                            type="button"
                            className={styles.attachmentRemove}
                            onClick={() => handleRemoveAttachment("media", item.id)}
                            aria-label="Quitar archivo"
                          >
                            <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                          </button>
                        </li>
                      ))}
                      {linkItems.map((item) => (
                        <li key={item.id} className={styles.attachmentItem}>
                          <span className={styles.attachmentIcon}>
                            <i className="fa-solid fa-link" aria-hidden="true"></i>
                          </span>
                          <a
                            href={item.url}
                            className={styles.attachmentLink}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {item.url}
                          </a>
                          <button
                            type="button"
                            className={styles.attachmentRemove}
                            onClick={() => handleRemoveAttachment("links", item.id)}
                            aria-label="Quitar enlace"
                          >
                            <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>
              <div className={styles.modalHints}>
                <span className={styles.modalHelper}>
                  Añade al menos un recurso multimedia o un enlace.
                </span>
                {attachmentError ? (
                  <span className={styles.modalError} role="alert">
                    Añade al menos un recurso multimedia o un enlace. Este campo no puede quedar vacío.
                  </span>
                ) : null}
              </div>
              <div className={styles.modalFooter}>
                <div className={styles.modalToolbar}>
                  <button
                    type="button"
                    className={styles.attachmentButton}
                    onClick={handleAddMediaClick}
                    title="Añadir imagen o vídeo"
                    aria-label="Añadir imagen o vídeo"
                  >
                    <i className="fa-regular fa-image" aria-hidden="true"></i>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    className={styles.hiddenInput}
                    onChange={handleFilesSelected}
                    tabIndex={-1}
                  />
                  <button
                    type="button"
                    className={styles.attachmentButton}
                    onClick={handleToggleLinkInput}
                    title="Añadir enlace"
                    aria-label="Añadir enlace"
                    aria-pressed={isAddingLink}
                  >
                    <i className="fa-solid fa-link" aria-hidden="true"></i>
                  </button>
                </div>
                <div className={styles.modalActions}>
                  <button
                    type="button"
                    className={`${styles.modalAction} ${styles.modalCancel}`}
                    onClick={handleCloseModal}
                    disabled={isPublishingPost}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className={`${styles.modalAction} ${styles.modalPublish}`}
                    disabled={!canPublish || isPublishingPost}
                    aria-disabled={!canPublish || isPublishingPost}
                  >
                    {isPublishingPost ? "Publicando..." : "Publicar"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
