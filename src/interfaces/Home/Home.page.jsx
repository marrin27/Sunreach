import styles from "./Home.module.css";

const navItems = [
  { icon: "fa-solid fa-house", label: "Inicio", active: true },
  { icon: "fa-solid fa-hashtag", label: "Explorar" },
  { icon: "fa-regular fa-bell", label: "Notificaciones" },
  { icon: "fa-regular fa-envelope", label: "Mensajes" },
  { icon: "fa-regular fa-bookmark", label: "Guardados" },
  { icon: "fa-regular fa-rectangle-list", label: "Listas" },
  { icon: "fa-regular fa-user", label: "Perfil" },
  { icon: "fa-solid fa-ellipsis", label: "Más" },
];

const posts = [
  {
    id: 1,
    displayName: "José Morón",
    handle: "@jmoron9",
    time: "2 h",
    initials: "JM",
    tone: "Noticias",
    text: "¡Día increíble! ¿Alguien en una rueda de prensa?",
    stats: { replies: 18, retweets: 42, likes: 210, shares: 4 },
  },
  {
    id: 2,
    displayName: "Punto de Break",
    handle: "@puntodebreak",
    time: "3 h",
    initials: "PB",
    tone: "Deportes",
    text: "No juego desde agosto pero sigo soñando en Shanghái. ¿Quién se apunta a una revancha?",
    media:
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=80",
    stats: { replies: 32, retweets: 108, likes: 502, shares: 16 },
  },
  {
    id: 3,
    displayName: "Pamphlets",
    handle: "@pamphlets",
    time: "6 h",
    initials: "PA",
    tone: "Última hora",
    text: "🛑 BREAKING | Corea del Norte emite comunicado de última hora. Estamos siguiendo minuto a minuto la situación.",
    stats: { replies: 96, retweets: 280, likes: 910, shares: 53 },
  },
];

function PostActions({ stats }) {
  const actions = [
    { icon: "fa-regular fa-comment", label: "Responder", value: stats.replies },
    { icon: "fa-solid fa-retweet", label: "Repostear", value: stats.retweets },
    { icon: "fa-regular fa-heart", label: "Me gusta", value: stats.likes },
    { icon: "fa-solid fa-arrow-up-from-bracket", label: "Compartir", value: stats.shares },
  ];

  return (
    <div className={styles.postActions}>
      {actions.map((action) => (
        <button key={action.label} type="button" className={styles.postActionButton}>
          <i className={action.icon} aria-hidden="true"></i>
          <span>{action.value}</span>
        </button>
      ))}
    </div>
  );
}

function Composer() {
  return (
    <div className={styles.composer}>
      <span className={styles.avatar}>NM</span>
      <div style={{ flex: 1 }}>
        <textarea placeholder="¿Qué está pasando?" rows={2}></textarea>
        <div className={styles.composerFooter}>
          <div className={styles.composerActions}>
            <button type="button" aria-label="Agregar imagen">
              <i className="fa-regular fa-image" aria-hidden="true"></i>
            </button>
            <button type="button" aria-label="Agregar encuesta">
              <i className="fa-solid fa-chart-column" aria-hidden="true"></i>
            </button>
            <button type="button" aria-label="Agregar emoji">
              <i className="fa-regular fa-face-smile" aria-hidden="true"></i>
            </button>
          </div>
          <button type="button" className={styles.composerButton}>
            Publicar
          </button>
        </div>
      </div>
    </div>
  );
}

function Post({ post }) {
  return (
    <article className={styles.postCard}>
      <span className={styles.avatar}>{post.initials}</span>
      <div className={styles.postContent}>
        <header className={styles.postHeader}>
          <span className={styles.displayName}>{post.displayName}</span>
          <span className={styles.handle}>{post.handle}</span>
          <span className={styles.time}>· {post.time}</span>
          {post.tone ? (
            <span className="badge rounded-pill bg-slate-800 text-white ms-2 px-3 py-1 small">
              {post.tone}
            </span>
          ) : null}
        </header>
        <p className={styles.postText}>{post.text}</p>
        {post.media ? (
          <div className={styles.postMedia}>
            <img src={post.media} alt="Ilustración del post" loading="lazy" />
          </div>
        ) : null}
        <PostActions stats={post.stats} />
      </div>
    </article>
  );
}

export default function HomePage({ onLogout } = {}) {
  const handleLogout = () => {
    localStorage.removeItem("token");
    if (typeof onLogout === "function") {
      onLogout();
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
          <button type="button" className={styles.postButton}>
            Publicar
          </button>
          <button type="button" className={`${styles.navItem} ${styles.logoutButton}`} onClick={handleLogout}>
            <i className="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i>
            <span>Cerrar sesión</span>
          </button>
        </aside>

        <section className={styles.feed}>
          <header className={styles.feedHeader}>Inicio</header>
          <Composer />
          {posts.map((post) => (
            <Post key={post.id} post={post} />
          ))}
        </section>
      </div>
    </div>
  );
}
