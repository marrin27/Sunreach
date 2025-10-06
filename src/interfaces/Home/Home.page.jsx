import { useEffect, useRef, useState } from "react";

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
    stats: { replies: 18, retweets: 42, likes: 210, dislikes: 6, views: 12800 },
    comments: [
      {
        id: "c-1-1",
        displayName: "El Canal Random",
        handle: "@elcanalrandom",
        time: "11 m",
        initials: "ER",
        text: "Felicidades, José. ¡Qué manera de cubrir la rueda de prensa!",
        likes: 42,
        dislikes: 1,
        isVerified: true,
      },
      {
        id: "c-1-2",
        displayName: "Bug",
        handle: "@killer_buug",
        time: "12 m",
        initials: "BG",
        text: "Nunca olvidaré cómo narraste aquel apagón en vivo. ¡Eres un crack!",
        likes: 31,
        dislikes: 0,
      },
      {
        id: "c-1-3",
        displayName: "Kajobo",
        handle: "@ckajobo",
        time: "15 m",
        initials: "KJ",
        text: "Ese día estaba ahí. Lo contaste mejor que nadie ✨",
        likes: 18,
        dislikes: 2,
      },
    ],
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
    stats: { replies: 32, retweets: 108, likes: 502, dislikes: 9, views: 45200 },
    comments: [
      {
        id: "c-2-1",
        displayName: "Chilin de Cojones",
        handle: "@Samuel160565648",
        time: "8 m",
        initials: "CC",
        text: "¡Qué fotón! Me dieron ganas de desempolvar la raqueta.",
        likes: 56,
        dislikes: 3,
      },
      {
        id: "c-2-2",
        displayName: "Anita Topspin",
        handle: "@anitatopspin",
        time: "12 m",
        initials: "AT",
        text: "La gente subestima lo que lograste en Shanghái. ¡Vamos por más!",
        likes: 73,
        dislikes: 4,
        isVerified: true,
      },
      {
        id: "c-2-3",
        displayName: "Guille Coach",
        handle: "@gcoach",
        time: "19 m",
        initials: "GC",
        text: "Revancha aceptada, pero esta vez no hay tie-break 😅",
        likes: 22,
        dislikes: 5,
      },
    ],
  },
  {
    id: 3,
    displayName: "Pamphlets",
    handle: "@pamphlets",
    time: "6 h",
    initials: "PA",
    tone: "Última hora",
    text: "🛑 BREAKING | Corea del Norte emite comunicado de última hora. Estamos siguiendo minuto a minuto la situación.",
    stats: { replies: 96, retweets: 280, likes: 910, dislikes: 25, views: 120300 },
    comments: [
      {
        id: "c-3-1",
        displayName: "mskinszsz",
        handle: "@mskinszsz",
        time: "1 h",
        initials: "MS",
        text: "Se viene madrugada informativa, gracias por cubrirlo al instante.",
        likes: 88,
        dislikes: 6,
      },
      {
        id: "c-3-2",
        displayName: "FaroTownCouncil",
        handle: "@faro_news",
        time: "2 h",
        initials: "FT",
        text: "Tenemos confirmación local de la alerta. Reenviamos detalles pronto.",
        likes: 41,
        dislikes: 3,
        isVerified: true,
      },
    ],
  },
];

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
                    className={`${styles.postDetailReplyButton} btn btn-outline-primary ms-auto`}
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
