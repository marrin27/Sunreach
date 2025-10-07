import { useEffect, useRef, useState } from "react";

import styles from "./Home.module.css";
import { Post } from "../../components/Post";
import { formatRelativeTime } from "../../shared/utils/date";

const navItems = [
  { icon: "fa-solid fa-house",          label: "Inicio",       active: true },
  { icon: "fa-solid fa-hashtag",        label: "Explorar" },
  { icon: "fa-regular fa-bell",         label: "Notificaciones" }, // esta suele estar OK en free
  { icon: "fa-regular fa-envelope",     label: "Mensajes" },       // OK en free
  { icon: "fa-regular fa-bookmark",     label: "Guardados" },      // OK en free
  { icon: "fa-solid fa-rectangle-list", label: "Listas" },         // antes: regular (no free)
  { icon: "fa-solid fa-user",           label: "Perfil" },         // antes: regular (no free)
  { icon: "fa-solid fa-ellipsis",       label: "Más" },
];

const now = Date.now();

const minutesAgo = (value) => new Date(now - value * 60 * 1000).toISOString();
const hoursAgo = (value) => new Date(now - value * 60 * 60 * 1000).toISOString();
const daysAgo = (value) => new Date(now - value * 24 * 60 * 60 * 1000).toISOString();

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
    comments: (post.comments ?? []).map((comment) => decorateComment(comment, currentNow)),
  };
}

const basePosts = [
  {
    id: 1,
    displayName: "Agencia Global",
    handle: "@agenciaglobal",
    initials: "AG",
    tone: "Última hora",
    postedAt: minutesAgo(95),
    text:
      "🚨 Actualización | La cumbre energética en Bruselas termina con un preacuerdo para limitar el precio del gas destinado a generación eléctrica. Los negociadores aseguran que habrá revisión trimestral y cláusula de emergencia para invierno.",
    media:
      "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1200&q=80",
    stats: { replies: 143, retweets: 321, likes: 1284, dislikes: 37, views: 98200 },
    comments: [
      {
        id: "1-1",
        displayName: "Lara Campos",
        handle: "@laracampos",
        initials: "LC",
        postedAt: minutesAgo(82),
        text: "Ojo al dato: el borrador incluye objetivos vinculantes de eficiencia. Esto puede cambiar el plan de inversiones de las eléctricas en 2024.",
        likes: 214,
        dislikes: 4,
        isVerified: true,
        replies: [
          {
            id: "1-1-1",
            displayName: "DataHub Energy",
            handle: "@datahub_energy",
            initials: "DE",
            postedAt: minutesAgo(74),
            text: "Estamos actualizando la hoja de cálculo en vivo con el detalle de consumo previsto por país.",
            likes: 61,
            dislikes: 1,
          },
          {
            id: "1-1-2",
            displayName: "María Grid",
            handle: "@maria_grid",
            initials: "MG",
            postedAt: minutesAgo(71),
            text: "Las comercializadoras ya piden webinar urgente con la CNMC para saber cómo reportar el nuevo tope.",
            likes: 43,
            dislikes: 0,
          },
          {
            id: "1-1-3",
            displayName: "Economía Pública",
            handle: "@ec_publica",
            initials: "EP",
            postedAt: minutesAgo(69),
            text: "Si fijan revisión trimestral habrá que reescribir todos los presupuestos autonómicos de energía.",
            likes: 52,
            dislikes: 2,
          },
        ],
      },
      {
        id: "1-2",
        displayName: "Gabriel S.",
        handle: "@gabrielstream",
        initials: "GS",
        postedAt: minutesAgo(68),
        text: "¿Algún país se opuso? Porque si Alemania duda, esto no pasa del titular.",
        likes: 131,
        dislikes: 12,
        replies: [
          {
            id: "1-2-1",
            displayName: "Analítica Bruselas",
            handle: "@an_brussels",
            initials: "AB",
            postedAt: minutesAgo(66),
            text: "Polonia pidió salvaguarda para industrias intensivas. Alemania se sumó si hay auditoría semestral.",
            likes: 38,
            dislikes: 4,
          },
          {
            id: "1-2-2",
            displayName: "Foro Energético",
            handle: "@foro_ener",
            initials: "FE",
            postedAt: minutesAgo(63),
            text: "Atentos al anexo tercero: fija cupo de importaciones LNG con prima especial hasta marzo.",
            likes: 29,
            dislikes: 3,
          },
        ],
      },
      {
        id: "1-3",
        displayName: "Periodismo Sin Filtro",
        handle: "@psinfiltro",
        initials: "PF",
        postedAt: minutesAgo(59),
        text: "El compromiso real será cuánto inviertan en infraestructura para almacenamiento. Seguimos el minuto a minuto.",
        likes: 87,
        dislikes: 3,
        replies: [
          {
            id: "1-3-1",
            displayName: "Almacena Datos",
            handle: "@almacena_datos",
            initials: "AD",
            postedAt: minutesAgo(55),
            text: "El borrador fija 2.400 millones para depósitos subterráneos. Falta ver cómo lo financian.",
            likes: 41,
            dislikes: 1,
          },
        ],
      },
    ],
  },
  {
    id: 2,
    displayName: "Radar Deportivo",
    handle: "@radardeportivo",
    initials: "RD",
    tone: "Deportes",
    postedAt: hoursAgo(4),
    text:
      "McLaren confirma que mantendrá la especificación aerodinámica de Singapur para Austin. Norris dijo en conferencia que prefieren sacrificar recta por estabilidad en curvas medias. El box ya prueba nuevo piso con sensores de presión.",
    media:
      "https://images.unsplash.com/photo-1615309662473-4e7f1d7c1589?auto=format&fit=crop&w=1200&q=80",
    stats: { replies: 96, retweets: 205, likes: 1897, dislikes: 22, views: 154200 },
    comments: [
      {
        id: "2-1",
        displayName: "Helena PitLane",
        handle: "@helenapitlane",
        initials: "HP",
        postedAt: hoursAgo(3.4),
        text: "El nuevo piso reduce 0.18s por vuelta según telemetría interna. Van con todo para cerrar subcampeonato.",
        likes: 256,
        dislikes: 8,
        replies: [
          {
            id: "2-1-1",
            displayName: "Tobias Analytics",
            handle: "@tobiracing",
            initials: "TA",
            postedAt: hoursAgo(3.2),
            text: "Confirmado en la planilla FIA: sensor en eje trasero para estudiar degradación en stint largo.",
            likes: 48,
            dislikes: 0,
          },
          {
            id: "2-1-2",
            displayName: "Boxes Latam",
            handle: "@boxeslatam",
            initials: "BL",
            postedAt: hoursAgo(3.1),
            text: "La telemetría filtrada muestra mejora de tracción en curva 11. McLaren lo probará en simulador nocturno.",
            likes: 32,
            dislikes: 1,
          },
          {
            id: "2-1-3",
            displayName: "Ingeniera PitWall",
            handle: "@pitwall_ing",
            initials: "PI",
            postedAt: hoursAgo(3),
            text: "Atentos a los sensores de presión: si llueve en Austin tocará recalibrar el ala trasera.",
            likes: 27,
            dislikes: 2,
          },
        ],
      },
      {
        id: "2-2",
        displayName: "Marcos L.",
        handle: "@mlaposta",
        initials: "ML",
        postedAt: hoursAgo(3),
        text: "Ferrari probó algo similar en Monza y terminaron desmontándolo. O se adaptan rápido o pierden viernes entero.",
        likes: 142,
        dislikes: 17,
        replies: [
          {
            id: "2-2-1",
            displayName: "Racing Data",
            handle: "@racingdata",
            initials: "RD",
            postedAt: hoursAgo(2.9),
            text: "La correlación túnel-pista fue 0.78 en Monza. Si McLaren clava Austin, Ferrari tendrá que copiar mapa.",
            likes: 24,
            dislikes: 3,
          },
        ],
      },
      {
        id: "2-3",
        displayName: "Claudia Timing",
        handle: "@ctiming",
        initials: "CT",
        postedAt: hoursAgo(2.5),
        text: "Horner dijo en la radio que mirarán onboard de Norris para Qualy. Esto ya es guerra fría aerodinámica.",
        likes: 119,
        dislikes: 9,
        replies: [
          {
            id: "2-3-1",
            displayName: "FanGarage",
            handle: "@fangarage",
            initials: "FG",
            postedAt: hoursAgo(2.3),
            text: "Checo también pidió cámara térmica. Quieren ver cómo gestiona McLaren el blistering.",
            likes: 21,
            dislikes: 2,
          },
          {
            id: "2-3-2",
            displayName: "Laura Overcut",
            handle: "@lauraovercut",
            initials: "LO",
            postedAt: hoursAgo(2.1),
            text: "Si cae safety temprano, la estrategia de Norris es doble parada. Se filtró briefing interno.",
            likes: 19,
            dislikes: 1,
          },
        ],
      },
    ],
  },
  {
    id: 3,
    displayName: "Investigación Ciudadana",
    handle: "@investigacionciudadana",
    initials: "IC",
    tone: "Contexto",
    postedAt: hoursAgo(7.5),
    text:
      "Publicamos el especial sobre el negocio de la vivienda turística: 30 entrevistas, 12 bases de datos cruzadas y visualizaciones interactivas para entender cómo cambió el alquiler en el centro en cinco años.",
    stats: { replies: 211, retweets: 512, likes: 2784, dislikes: 44, views: 209300 },
    comments: [
      {
        id: "3-1",
        displayName: "Mapas Urbanos",
        handle: "@mapasurbanos",
        initials: "MU",
        postedAt: hoursAgo(6.8),
        text: "El mapa comparativo 2019 vs 2023 es brutal. Gracias por liberar los datos en CSV.",
        likes: 401,
        dislikes: 6,
        replies: [
          {
            id: "3-1-1",
            displayName: "GeoLab",
            handle: "@geolab_io",
            initials: "GL",
            postedAt: hoursAgo(6.5),
            text: "Importamos las capas a QGIS y ya vemos correlación con licencias turísticas.",
            likes: 58,
            dislikes: 2,
          },
        ],
      },
      {
        id: "3-2",
        displayName: "Irene Housing",
        handle: "@irene_housing",
        initials: "IH",
        postedAt: hoursAgo(6.2),
        text: "Ya tengo cita con inquilinos para comentar el reportaje. Las cifras por barrio explican por qué suben los desahucios.",
        likes: 318,
        dislikes: 11,
        replies: [
          {
            id: "3-2-1",
            displayName: "Frente Vecinal",
            handle: "@frentevecinal",
            initials: "FV",
            postedAt: hoursAgo(5.9),
            text: "Vamos a usarlo en la asamblea del sábado. Gracias por el acceso anticipado.",
            likes: 77,
            dislikes: 2,
          },
          {
            id: "3-2-2",
            displayName: "Observatorio Alquiler",
            handle: "@obsalquiler",
            initials: "OA",
            postedAt: hoursAgo(5.7),
            text: "El dataset incluye hipotecas por distrito. Eso permite cruzar con los desalojos de 2022.",
            likes: 49,
            dislikes: 1,
          },
        ],
      },
      {
        id: "3-3",
        displayName: "Nuria Reporter",
        handle: "@nuriReporter",
        initials: "NR",
        postedAt: hoursAgo(5.5),
        text: "Dejen fijo el gráfico de inversión extranjera. Da contexto a la historia de Airbnb en Latinoamérica.",
        likes: 195,
        dislikes: 5,
        replies: [
          {
            id: "3-3-1",
            displayName: "Datos Turismo",
            handle: "@datos_turismo",
            initials: "DT",
            postedAt: hoursAgo(5.2),
            text: "Les mandamos comparativa con Lisboa y Ciudad de México para complementar la historia.",
            likes: 33,
            dislikes: 0,
          },
        ],
      },
    ],
  },
  {
    id: 4,
    displayName: "Clima en Directo",
    handle: "@clima_directo",
    initials: "CD",
    tone: "Tiempo real",
    postedAt: minutesAgo(35),
    text:
      "Radar actualizado: el frente frío deja precipitaciones intensas en Galicia y desplazará las tormentas hacia León durante la madrugada. Protección Civil pide evitar desplazamientos en carreteras secundarias.",
    media:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80",
    stats: { replies: 64, retweets: 138, likes: 932, dislikes: 14, views: 88400 },
    comments: [
      {
        id: "4-1",
        displayName: "Meteo Ourense",
        handle: "@meteoourense",
        initials: "MO",
        postedAt: minutesAgo(28),
        text: "Confirmamos ráfagas de 90 km/h en la estación del puerto. Subimos vídeo en breve.",
        likes: 173,
        dislikes: 3,
        replies: [
          {
            id: "4-1-1",
            displayName: "Alertas Galicia",
            handle: "@alertas_gal",
            initials: "AG",
            postedAt: minutesAgo(26),
            text: "Protección Civil despliega generadores en A Gudiña. Aviso naranja hasta las 05:00.",
            likes: 36,
            dislikes: 1,
          },
        ],
      },
      {
        id: "4-2",
        displayName: "Camila Tráfico",
        handle: "@camilatrafic",
        initials: "CT",
        postedAt: minutesAgo(24),
        text: "La A-52 ya tiene desvío preventivo. Eviten salir si no es imprescindible.",
        likes: 142,
        dislikes: 7,
        replies: [
          {
            id: "4-2-1",
            displayName: "DGT Noroeste",
            handle: "@dgt_noroeste",
            initials: "DN",
            postedAt: minutesAgo(22),
            text: "Se habilita carril reversible entre Verín y Xinzo. Actualizaremos cada 30 minutos.",
            likes: 28,
            dislikes: 1,
          },
        ],
      },
      {
        id: "4-3",
        displayName: "Edu Meteo",
        handle: "@edumeteo",
        initials: "EM",
        postedAt: minutesAgo(20),
        text: "Gracias por el radar en tiempo real. La celda llega a Ponferrada a las 23:40 según modelo WRF.",
        likes: 121,
        dislikes: 2,
        replies: [
          {
            id: "4-3-1",
            displayName: "Radar Castilla",
            handle: "@radarcastilla",
            initials: "RC",
            postedAt: minutesAgo(18),
            text: "El modelo ICON coincide con WRF. Se espera granizo mediano en El Bierzo.",
            likes: 23,
            dislikes: 0,
          },
          {
            id: "4-3-2",
            displayName: "Meteo Lugo",
            handle: "@meteolugo",
            initials: "ML",
            postedAt: minutesAgo(16),
            text: "Nuestra estación marca 12 litros en 20 minutos. Alerta en comarcas interiores.",
            likes: 19,
            dislikes: 0,
          },
        ],
      },
    ],
  },
  {
    id: 5,
    displayName: "TecnoFiles",
    handle: "@tecnofiles",
    initials: "TF",
    tone: "Tecnología",
    postedAt: daysAgo(1),
    text:
      "Meta adelantó en exclusiva que probará etiquetas obligatorias para contenidos generados por IA en Stories. El test inicial cubre 12 países y tendrá revisión en vivo con moderadores regionales.",
    stats: { replies: 178, retweets: 402, likes: 2190, dislikes: 58, views: 302500 },
    comments: [
      {
        id: "5-1",
        displayName: "Noelia Codes",
        handle: "@noeliacodes",
        initials: "NC",
        postedAt: hoursAgo(19),
        text: "Esto obliga a TikTok a mover ficha en disclosure. Revisen la letra pequeña: penalización si ocultas procedencia.",
        likes: 267,
        dislikes: 15,
        isVerified: true,
        replies: [
          {
            id: "5-1-1",
            displayName: "LegalTech Now",
            handle: "@legaltechnow",
            initials: "LN",
            postedAt: hoursAgo(18.7),
            text: "El contrato piloto obliga a etiquetar antes de las 24 horas o se suspende la cuenta publicitaria.",
            likes: 46,
            dislikes: 2,
          },
        ],
      },
      {
        id: "5-2",
        displayName: "Streaming Insider",
        handle: "@streaming_ins",
        initials: "SI",
        postedAt: hoursAgo(18.4),
        text: "Las agencias ya piden dashboard compartido para revisar cuántas piezas detectó la IA. Buen paso.",
        likes: 189,
        dislikes: 9,
        replies: [
          {
            id: "5-2-1",
            displayName: "MarTech Club",
            handle: "@martech_club",
            initials: "MC",
            postedAt: hoursAgo(18.1),
            text: "Meta incluirá alerta push para creativos cuando el clasificador marque una historia como IA.",
            likes: 28,
            dislikes: 1,
          },
        ],
      },
      {
        id: "5-3",
        displayName: "Javi Moderador",
        handle: "@javier_mod",
        initials: "JM",
        postedAt: hoursAgo(17.9),
        text: "Trabajo en el piloto. El etiquetado se añade en menos de 45 segundos tras subir la historia.",
        likes: 165,
        dislikes: 6,
        replies: [
          {
            id: "5-3-1",
            displayName: "IA Policies",
            handle: "@iapolicies",
            initials: "IP",
            postedAt: hoursAgo(17.5),
            text: "¿Aplicará también a reels patrocinados? El documento interno lo deja en manos del anunciante.",
            likes: 24,
            dislikes: 2,
          },
        ],
      },
    ],
  },
  {
    id: 6,
    displayName: "Cultura Urbana",
    handle: "@culturaurbana",
    initials: "CU",
    tone: "Cultura",
    postedAt: hoursAgo(10.5),
    text:
      "El festival Sonidos del Barrio suma a Trueno, Villano Antillano y Ana Tijoux para el cierre del domingo. Habrá streaming multicámara y acceso libre a archivo de sesiones anteriores.",
    media:
      "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=1200&q=80",
    stats: { replies: 87, retweets: 245, likes: 1734, dislikes: 19, views: 133800 },
    comments: [
      {
        id: "6-1",
        displayName: "Agenda Indie",
        handle: "@agenda_indie",
        initials: "AI",
        postedAt: hoursAgo(9.8),
        text: "Se agotan los abonos de domingo. El streaming será vía app municipal y YouTube simultáneo.",
        likes: 203,
        dislikes: 5,
        replies: [
          {
            id: "6-1-1",
            displayName: "Ticket Radar",
            handle: "@ticketradar",
            initials: "TR",
            postedAt: hoursAgo(9.5),
            text: "Confirman segunda tanda de entradas el viernes a las 10:00. Venta sólo online.",
            likes: 31,
            dislikes: 1,
          },
        ],
      },
      {
        id: "6-2",
        displayName: "Lupe en Vivo",
        handle: "@lupeenvivo",
        initials: "LV",
        postedAt: hoursAgo(9.1),
        text: "Necesitamos mapa de escenarios. ¿Lo publican mañana?",
        likes: 118,
        dislikes: 7,
        replies: [
          {
            id: "6-2-1",
            displayName: "Cultura Joven",
            handle: "@culturajoven",
            initials: "CJ",
            postedAt: hoursAgo(8.9),
            text: "El área de prensa dijo que suben PDF interactivo con accesos y horarios nocturnos.",
            likes: 22,
            dislikes: 1,
          },
          {
            id: "6-2-2",
            displayName: "Mapa Festival",
            handle: "@mapafestival",
            initials: "MF",
            postedAt: hoursAgo(8.8),
            text: "Preparando versión en Google Maps con rutas accesibles. La compartimos en unas horas.",
            likes: 18,
            dislikes: 0,
          },
        ],
      },
      {
        id: "6-3",
        displayName: "Santiago Crew",
        handle: "@santiagocrew",
        initials: "SC",
        postedAt: hoursAgo(8.7),
        text: "El documental del año pasado quedó libre en Vimeo. Buenísima decisión sumar archivo.",
        likes: 149,
        dislikes: 6,
        replies: [
          {
            id: "6-3-1",
            displayName: "Archivo Sonidos",
            handle: "@archivosonidos",
            initials: "AS",
            postedAt: hoursAgo(8.4),
            text: "Estamos remasterizando los shows de Trueno de 2022. Van a quedar en 4K.",
            likes: 26,
            dislikes: 1,
          },
        ],
      },
    ],
  },
];

const posts = basePosts.map((post) => decoratePost(post, now));

function Composer({ onOpenModal }) {
  return (
    <div className={styles.composer}>
      <span className={styles.composerAvatar}>NM</span>
      <div className={styles.composerBody}>
        <button
          type="button"
          className={styles.composerPrompt}
          onClick={() => onOpenModal?.()}
        >
          Añadir noticia...
        </button>
      </div>
      <button
        type="button"
        className={styles.composerButton}
        onClick={() => onOpenModal?.()}
      >
        Añadir noticia
      </button>
    </div>
  );
}

export default function HomePage({ onLogout } = {}) {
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
  const inlineComposerRef = useRef(null);
  const [inlineCommentValue, setInlineCommentValue] = useState("");
  const [isInlineComposerVisible, setInlineComposerVisible] = useState(true);
  const fileInputRef = useRef(null);

  const selectedPost = posts.find((post) => post.id === selectedPostId) ?? null;
  const commentComposerPost =
    posts.find((post) => post.id === commentComposerPostId) ?? null;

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
    setCommentComposerPostId(null);
    setCommentValue("");
  };

  const handleSubmitComment = (event) => {
    event.preventDefault();

    if (!commentValue.trim()) {
      return;
    }

    handleCloseCommentComposer();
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
    setIsModalOpen(false);
    setContentValue("");
    setContentError(false);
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

    setMediaItems((previous) => [
      ...previous,
      ...files.map((file, index) => ({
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

  const hasAttachments = mediaItems.length > 0 || linkItems.length > 0;
  const canPublish = Boolean(contentValue.trim()) && hasAttachments;

  useEffect(() => {
    setInlineCommentValue("");
    setInlineComposerVisible(true);
  }, [selectedPostId]);

  const handleInlineCommentSubmit = () => {
    if (!inlineCommentValue.trim()) {
      return;
    }

    setInlineCommentValue("");
  };

  const handleSubmit = (event) => {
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

    handleCloseModal();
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
              {navItems.map((item) => (
                <li
                  key={item.label}
                  className={`${styles.navItem} ${item.active ? styles.navItemActive : ""}`.trim()}
                >
                  <i className={item.icon} aria-hidden="true"></i>
                  <span>{item.label}</span>
                </li>
              ))}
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
          {!selectedPost ? (
            <div className={styles.feedTimeline}>
              <div className={styles.feedHeader}>Inicio</div>
              <Composer onOpenModal={handleOpenModal} />
              <div className={styles.feedList}>
                {posts.map((post) => (
                  <Post
                    key={post.id}
                    post={post}
                    onSelect={handleSelectPost}
                    onOpenReply={handleOpenCommentComposer}
                  />
                ))}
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
                  />
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {commentComposerPost ? (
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
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className={styles.commentModalPrimary}
                    disabled={!commentValue.trim()}
                  >
                    Responder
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
            aria-labelledby="composer-modal-title"
            onClick={(event) => {
              event.stopPropagation();
            }}
          >
            <header className={styles.modalHeader}>
              <span id="composer-modal-title" className={styles.modalTitle}>
                Añadir noticia
              </span>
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
              <label className={styles.modalField}>
                <span className={styles.modalFieldLabel}>Temática</span>
                <input
                  type="text"
                  name="topic"
                  placeholder="Ej. Política, Deportes, Tecnología"
                />
              </label>
              <label
                className={`${styles.modalField} ${contentError ? styles.modalFieldError : ""}`.trim()}
              >
                <span className={styles.modalFieldLabel}>
                  Contenido de la noticia <span className={styles.requiredMark}>*</span>
                </span>
                <textarea
                  name="content"
                  placeholder="Comparte los detalles principales..."
                  rows={5}
                  value={contentValue}
                  onChange={(event) => {
                    const { value } = event.target;
                    setContentValue(value);
                    if (value.trim()) {
                      setContentError(false);
                    }
                  }}
                  aria-invalid={contentError || undefined}
                ></textarea>
                <span className={styles.fieldHelper}>Este campo es obligatorio.</span>
                {contentError ? (
                  <span className={styles.fieldNote} role="alert">
                    Describe la noticia. Este campo no puede quedar vacío.
                  </span>
                ) : null}
              </label>
              <div
                className={`${styles.modalField} ${attachmentError ? styles.modalFieldError : ""}`.trim()}
              >
                <span className={styles.modalFieldLabel}>
                  Recursos multimedia o enlaces <span className={styles.requiredMark}>*</span>
                </span>
                <div
                  className={`${styles.attachmentArea} ${
                    attachmentError ? styles.attachmentAreaError : ""
                  }`.trim()}
                  aria-invalid={attachmentError || undefined}
                >
                  <div className={styles.attachmentToolbar}>
                    <button
                      type="button"
                      className={styles.attachmentButton}
                      onClick={handleAddMediaClick}
                      title="Añadir imagen o vídeo"
                      aria-label="Añadir imagen o vídeo"
                    >
                      <i className="fa-solid fa-photo-film" aria-hidden="true"></i>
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
                    >
                      <i className="fa-solid fa-link" aria-hidden="true"></i>
                    </button>
                  </div>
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
                <span className={styles.fieldHelper}>
                  Añade al menos un recurso multimedia o un enlace.
                </span>
                {attachmentError ? (
                  <span className={styles.fieldNote} role="alert">
                    Añade al menos un recurso multimedia o un enlace. Este campo no puede quedar vacío.
                  </span>
                ) : null}
              </div>
              <div className={styles.modalFooter}>
                <button
                  type="button"
                  className={`${styles.modalAction} ${styles.modalSecondary}`}
                  onClick={handleCloseModal}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className={`${styles.modalAction} ${styles.modalPrimary}`}
                  disabled={!canPublish}
                  aria-disabled={!canPublish}
                >
                  Publicar
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
