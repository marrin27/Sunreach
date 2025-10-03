import styles from "./Home.module.css";
import { Post } from "../../components/Post";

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
