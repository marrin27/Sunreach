import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import styles from "./Home.module.css";
import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import avatarIndicatorStyles from "../../shared/styles/AvatarPresenceIndicator.module.css";
import { Post } from "../../components/Post";
import { PostDetailPanel } from "../../components/PostDetailPanel";
import AsideSearch from "../../components/AsideSearch";
import FeaturedSourcesPanel from "../../components/FeaturedSourcesPanel";
import { TrendPanel } from "../../components/TrendPanel";
import TagChip from "../../components/TagChip";
import IconButton from "../../components/IconButton";
import { formatRelativeTime } from "../../shared/utils/date";
import {
  createPost,
  createPostComment,
  listPosts,
} from "./home.api";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import {
  CURRENT_USER,
  HOME_SOURCES,
} from "./Home.data";
import { FOLLOWING_PROFILES } from "../../shared/data/following";
import {
  CURRENT_PROFILE_HANDLE,
  getProfileByHandle,
  normalizeProfileHandle,
} from "../../shared/data/profiles";
import { getExploreParaTiTopTrends } from "../../shared/data/explore";
import { LIMITS } from "../../shared/config/constants";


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
          <i className="fa-solid fa-user-check" aria-hidden="true"></i>
          <span>Siguiendo</span>
        </button>
      </div>
    );
  }

  return (
    <div className={styles.subscriptionBar}>
      <div className={styles.subscriptionScroll}>
        {items.map((item) => {
          const isActive = item.id === activeId;
          const avatarStyle = item.avatarColor
            ? { "--avatar-color": item.avatarColor }
            : undefined;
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
              <span
                className={`${avatarIndicatorStyles.wrapper} ${styles.subscriptionAvatarWrapper}`.trim()}
                style={avatarStyle}
              >
                <span className={styles.subscriptionAvatar} aria-hidden="true">
                  {item.initials}
                </span>
                {item.hasUnseenContent ? (
                  <>
                    <span
                      className={avatarIndicatorStyles.indicator}
                      aria-hidden="true"
                    ></span>
                    <span className={avatarIndicatorStyles.visuallyHidden}>
                      {`${item.displayName} tiene publicaciones nuevas`}
                    </span>
                  </>
                ) : null}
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
        <i className="fa-solid fa-user-check" aria-hidden="true"></i>
        <span>Siguiendo</span>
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

// Genera el estado base que el compositor utiliza por cada contexto (inline/modal)
// para que las interacciones del modal no afecten a la vista principal.
const createComposerDraft = () => ({
  contentValue: "",
  contentError: false,
  mediaItems: [],
  linkItems: [],
  isAddingLink: false,
  linkValue: "",
  attachmentError: false,
  topicValue: "",
  topicDraft: "",
  isEditingTopic: false,
  isPublishing: false,
});

export default function HomePage({
  onLogout,
  activeSection = "Inicio",
  onNavigateSection,
  shouldOpenComposer = false,
  onComposerIntentHandled,
  onComposerClosed,
  initialScrollTop = 0,
  onRememberState,
  onOpenProfile,
  isProfileNavActive = false,
  onSubmitGlobalSearch,
  renderOnlyComposer = false,
} = {}) {
  const [postCollection, setPostCollection] = useState([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [postsError, setPostsError] = useState(null);
  const [timeReference, setTimeReference] = useState(() => Date.now());
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isSubmittingInlineComment, setIsSubmittingInlineComment] = useState(false);
  const [isCommentModalFocused, setIsCommentModalFocused] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [commentDiscussionIntent, setCommentDiscussionIntent] = useState("aclarar");
  const [commentDiscussionMediaItems, setCommentDiscussionMediaItems] = useState([]);
  const [commentDiscussionLinkItems, setCommentDiscussionLinkItems] = useState([]);
  const [isAddingCommentDiscussionLink, setIsAddingCommentDiscussionLink] = useState(false);
  const [commentDiscussionLinkValue, setCommentDiscussionLinkValue] = useState("");
  const [commentDiscussionError, setCommentDiscussionError] = useState(false);
  // Estados independientes para el compositor inline y el modal.
  const [composerDrafts, setComposerDrafts] = useState(() => ({
    inline: createComposerDraft(),
    modal: createComposerDraft(),
  }));
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [commentComposerPostId, setCommentComposerPostId] = useState(null);
  const [commentValue, setCommentValue] = useState("");
  const inlineComposerRef = useRef(null);
  const composerTextareaRefs = useRef({ inline: null, modal: null });
  const [inlineCommentValue, setInlineCommentValue] = useState("");
  const [isInlineComposerVisible, setInlineComposerVisible] = useState(true);
  const [linkContext, setLinkContext] = useState("inline");
  const [topicContext, setTopicContext] = useState("inline");
  const [composerFocusState, setComposerFocusState] = useState({
    inline: false,
    modal: false,
  });
  const fileInputRefs = useRef({ inline: null, modal: null });
  const commentDiscussionFileInputRef = useRef(null);
  const linkInputRefs = useRef({ inline: null, modal: null });
  const topicInputRefs = useRef({ inline: null, modal: null });
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const [activeSubscriptionId, setActiveSubscriptionId] = useState(null);
  const [postConversationModes, setPostConversationModes] = useState({});
  // Referencia al contenedor desplazable principal para recordar la posición de lectura.
  const scrollContainerRef = useRef(null);
  const latestScrollTopRef = useRef(initialScrollTop);
  // Actualiza el borrador de un contexto concreto fusionando los cambios recibidos.
  const updateComposerDraft = useCallback((context, recipe) => {
    setComposerDrafts((previous) => {
      const currentDraft = previous[context] ?? createComposerDraft();
      const nextDraft = recipe(currentDraft);
      return {
        ...previous,
        [context]: nextDraft,
      };
    });
  }, []);
  const inlineDraft = composerDrafts.inline;
  const modalDraft = composerDrafts.modal;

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
  const resolveConversationMode = useCallback(
    (postId) =>
      postId && postConversationModes[postId] === "discursion"
        ? "discursion"
        : "comentarios",
    [postConversationModes]
  );
  const selectedConversationMode = resolveConversationMode(selectedPostId);
  const commentComposerMode = resolveConversationMode(commentComposerPostId);
  const commentDiscussionHasEvidence = useMemo(
    () =>
      commentDiscussionMediaItems.length > 0 ||
      commentDiscussionLinkItems.length > 0,
    [commentDiscussionLinkItems.length, commentDiscussionMediaItems.length]
  );

  useEffect(() => {
    if (commentComposerMode !== "discursion" || commentDiscussionHasEvidence) {
      setCommentDiscussionError(false);
    }
  }, [commentComposerMode, commentDiscussionHasEvidence]);

  const followingProfileIndex = useMemo(() => {
    const index = new Map();
    FOLLOWING_PROFILES.forEach((profile) => {
      if (profile.handle) {
        index.set(
          normalizeProfileHandle(profile.handle, profile.id),
          profile
        );
      }
      index.set(profile.id, profile);
      if (profile.displayName) {
        index.set(profile.displayName.toLowerCase(), profile);
      }
    });
    return index;
  }, []);

  const subscriptions = useMemo(() => {
    const map = new Map();

    postCollection.forEach((entry) => {
      const key = entry.handle ?? entry.displayName ?? entry.id;
      if (!key || map.has(key)) {
        return;
      }

      const initials = entry.initials
        ? entry.initials
        : (entry.displayName ?? entry.handle ?? "Cuenta")
            .replace('@', '')
            .slice(0, 2)
            .toUpperCase();

      const normalizedHandle = entry.handle
        ? normalizeProfileHandle(entry.handle, entry.id)
        : null;
      const datasetProfile =
        (normalizedHandle && followingProfileIndex.get(normalizedHandle)) ||
        followingProfileIndex.get(entry.id) ||
        (entry.displayName
          ? followingProfileIndex.get(entry.displayName.toLowerCase())
          : null);

      map.set(key, {
        id: key,
        displayName: entry.displayName ?? entry.handle ?? "Cuenta",
        handle: entry.handle ?? null,
        initials,
        hasUnseenContent: datasetProfile?.hasUnseenContent ?? false,
        avatarColor: datasetProfile?.avatarColor ?? undefined,
      });
    });

    return Array.from(map.values());
  }, [postCollection, followingProfileIndex]);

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

  // Mantiene la posición conocida alineada con la prop inicial cada vez que se actualiza.
  useEffect(() => {
    latestScrollTopRef.current = initialScrollTop;
  }, [initialScrollTop]);

  // Construye un snapshot reutilizable de la posición y permite almacenarlo en la app.
  const rememberHomeState = useCallback(
    (overrides = {}) => {
      const node = scrollContainerRef.current;
      const currentScrollTop = node?.scrollTop ?? latestScrollTopRef.current ?? 0;
      const snapshot = {
        scrollTop: currentScrollTop,
        ...overrides,
      };

      latestScrollTopRef.current = currentScrollTop;
      onRememberState?.(snapshot);
      return snapshot;
    },
    [onRememberState]
  );

  // Guarda la última posición conocida al desmontar la portada.
  useEffect(() => {
    return () => {
      rememberHomeState();
    };
  }, [rememberHomeState]);

  const resetCommentDiscussionDraft = useCallback(() => {
    setCommentDiscussionIntent("aclarar");
    setCommentDiscussionMediaItems((previous) => {
      previous.forEach((item) => {
        if (item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
      });
      return [];
    });
    setCommentDiscussionLinkItems([]);
    setIsAddingCommentDiscussionLink(false);
    setCommentDiscussionLinkValue("");
    setCommentDiscussionError(false);
  }, []);

  // Centraliza la navegación hacia la vista de perfil conservando la posición actual.
  const handleProfileOpen = useCallback(
    (profileData) => {
      if (typeof onOpenProfile !== "function" || !profileData) {
        return;
      }

      const snapshot = rememberHomeState();
      onOpenProfile(profileData, {
        originView: "home",
        originSection: "Inicio",
        stateSnapshot: snapshot,
      });
    },
    [onOpenProfile, rememberHomeState]
  );

    // Cuando la página se usa únicamente como anfitrión del modal global evitamos
    // renderizar la parrilla completa para mantener visible la sección de origen.
    const shouldRenderFullLayout = !renderOnlyComposer;
    const isHomeActive = shouldRenderFullLayout && activeSection === "Inicio";

    // Observa el desplazamiento para mantener el registro siempre actualizado.
  useEffect(() => {
    if (selectedPost) {
      return undefined;
    }

    const node = scrollContainerRef.current;
    if (!node) {
      return undefined;
    }

    const handleScroll = () => {
      latestScrollTopRef.current = node.scrollTop;
    };

    node.addEventListener("scroll", handleScroll, { passive: true });
    latestScrollTopRef.current = node.scrollTop ?? latestScrollTopRef.current ?? 0;

    return () => {
      node.removeEventListener("scroll", handleScroll);
    };
  }, [selectedPost]);

  // Restaura la posición almacenada cada vez que la cronología vuelve a estar visible.
  useLayoutEffect(() => {
    if (!shouldRenderFullLayout || selectedPost) {
      return undefined;
    }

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

    // Restaurar el desplazamiento antes del repintado evita parpadeos perceptibles
    // cuando se vuelve desde el detalle de una publicación.
    const previousBehavior = node.style.scrollBehavior;
    node.style.scrollBehavior = "auto";
    node.scrollTop = targetScrollTop;
    node.style.scrollBehavior = previousBehavior;
    latestScrollTopRef.current = node.scrollTop ?? targetScrollTop;

    return undefined;
  }, [initialScrollTop, selectedPost, shouldRenderFullLayout]);

    useEffect(() => {
      if (!shouldRenderFullLayout) {
        return undefined;
      }

    let isActive = true;

    const loadPosts = async () => {
      setIsLoadingPosts(true);
      setPostsError(null);

      try {
        const data = await listPosts();
        if (!isActive) {
          return;
        }

        setPostCollection(data.slice(0, LIMITS.postFeedMaxPosts));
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
  }, [shouldRenderFullLayout]);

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
    resetCommentDiscussionDraft();
  };

  const setConversationModeForPost = useCallback((postId, mode) => {
    if (!postId || !mode) {
      return;
    }

    setPostConversationModes((current) => ({
      ...current,
      [postId]: mode === "discursion" ? "discursion" : "comentarios",
    }));
  }, []);

  const handleToggleCommentComposerMode = () => {
    if (!commentComposerPostId) {
      return;
    }

    const nextMode = commentComposerMode === "discursion" ? "comentarios" : "discursion";
    setConversationModeForPost(commentComposerPostId, nextMode);
    setCommentDiscussionError(false);
  };

  const handleConversationModeChange = useCallback((postId, mode) => {
    if (!postId || !mode) {
      return;
    }

    setPostConversationModes((current) => ({
      ...current,
      [postId]: mode === "discursion" ? "discursion" : "comentarios",
    }));
  }, []);

  const handleToggleCommentComposerMode = () => {
    if (!commentComposerPostId) {
      return;
    }

    const nextMode = commentComposerMode === "discursion" ? "comentarios" : "discursion";
    handleConversationModeChange(commentComposerPostId, nextMode);
    setCommentDiscussionError(false);
  };

  const handleConversationModeChange = useCallback((postId, mode) => {
    if (!postId || !mode) {
      return;
    }

    setPostConversationModes((current) => ({
      ...current,
      [postId]: mode === "discursion" ? "discursion" : "comentarios",
    }));
  }, []);

  const handleCloseCommentComposer = () => {
    setIsSubmittingComment(false);
    setCommentComposerPostId(null);
    setCommentValue("");
    setIsCommentModalFocused(false);
    resetCommentDiscussionDraft();
  };

  const primarySidebarSections = new Set([
    "Inicio",
    "Explorar",
    "Siguiendo",
    "Historial",
    "Listas",
  ]);

  const handleNavClick = (label) => {
    if (!label) {
      return;
    }

    if (primarySidebarSections.has(label)) {
      rememberHomeState();
      onNavigateSection?.(label);
      return;
    }

    if (label === "Perfil") {
      // Aseguramos que el botón del sidebar siempre carga el perfil autenticado
      // incluyendo la ficha ampliada del registro compartido.
      const currentProfile =
        getProfileByHandle(CURRENT_PROFILE_HANDLE) ?? CURRENT_USER;
      handleProfileOpen(currentProfile);
      return;
    }

    console.info(`La sección ${label} estará disponible próximamente.`);
  };

  const normalizeCommentPayload = (submittedValue) => {
    if (submittedValue && typeof submittedValue === "object") {
      return {
        ...submittedValue,
        text: typeof submittedValue.text === "string" ? submittedValue.text : "",
      };
    }

    return { text: typeof submittedValue === "string" ? submittedValue : "" };
  };

  const handleSubmitComment = async (event) => {
    event.preventDefault();

    const payload = {
      ...normalizeCommentPayload(commentValue),
      mode: commentComposerMode,
      intent:
        commentComposerMode === "discursion" ? commentDiscussionIntent : undefined,
      attachments:
        commentComposerMode === "discursion"
          ? {
              media: commentDiscussionMediaItems.map((item) => ({
                id: item.id,
                url: item.url,
                type: item.type,
              })),
              links: commentDiscussionLinkItems.map((item) => ({
                id: item.id,
                url: item.url,
                label: item.label,
              })),
            }
          : undefined,
    };
    const trimmed = (payload.text ?? "").trim();
    if (!trimmed || !commentComposerPostRaw) {
      return;
    }

    if (commentComposerMode === "discursion" && !commentDiscussionHasEvidence) {
      setCommentDiscussionError(true);
      return;
    }

    setIsSubmittingComment(true);

    try {
      const newComment = await createPostComment(commentComposerPostRaw.id, {
        ...payload,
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

  // Reenvía el término introducido en el buscador lateral hacia la navegación
  // global para abrir directamente los resultados en Explorar.
  const handleAsideSearchSubmit = (query) => {
    const snapshot = rememberHomeState();
    onSubmitGlobalSearch?.(query, {
      originView: "home",
      originSection: "Inicio",
      stateSnapshot: snapshot,
    });
  };

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const adjustTextareaHeight = useCallback((variant) => {
    const textarea = composerTextareaRefs.current[variant];
    if (!textarea) {
      return;
    }

    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, []);

  const resetComposerState = useCallback(
    (context) => {
      if (!context) {
        return;
      }

      setComposerDrafts((previous) => {
        const draftToReset = previous[context] ?? createComposerDraft();
        draftToReset.mediaItems.forEach((item) => {
          if (item.previewUrl) {
            URL.revokeObjectURL(item.previewUrl);
          }
        });

        return {
          ...previous,
          [context]: createComposerDraft(),
        };
      });

      setComposerFocusState((previous) => ({
        ...previous,
        [context]: false,
      }));

      if (linkContext === context) {
        setLinkContext("inline");
      }
      if (topicContext === context) {
        setTopicContext("inline");
      }

      const fileInput = fileInputRefs.current[context];
      if (fileInput) {
        fileInput.value = "";
      }

      const linkInput = linkInputRefs.current[context];
      if (linkInput) {
        linkInput.value = "";
      }

      const textarea = composerTextareaRefs.current[context];
      if (textarea) {
        textarea.style.height = "";
      }
    },
    [linkContext, topicContext]
  );

  useEffect(() => {
    if (shouldOpenComposer) {
      handleOpenModal();
      onComposerIntentHandled?.();
    }
  }, [shouldOpenComposer, onComposerIntentHandled]);

  const handleCloseModal = (options = {}) => {
    setIsModalOpen(false);
    resetComposerState("modal");
    onComposerClosed?.(options);
  };

  const inlineIsAddingLink = inlineDraft.isAddingLink;
  const modalIsAddingLink = modalDraft.isAddingLink;
  useEffect(() => {
    if (!linkContext) {
      return;
    }

    const isAddingInContext =
      linkContext === "modal" ? modalIsAddingLink : inlineIsAddingLink;
    if (isAddingInContext) {
      const target =
        linkInputRefs.current[linkContext] ??
        linkInputRefs.current.inline ??
        linkInputRefs.current.modal;
      target?.focus();
    }
  }, [linkContext, inlineIsAddingLink, modalIsAddingLink]);

  useEffect(() => {
    adjustTextareaHeight("inline");
  }, [adjustTextareaHeight, inlineDraft.contentValue]);

  useEffect(() => {
    if (!isModalOpen) {
      return;
    }
    adjustTextareaHeight("modal");
  }, [adjustTextareaHeight, isModalOpen, modalDraft.contentValue]);

  const inlineIsEditingTopic = inlineDraft.isEditingTopic;
  const modalIsEditingTopic = modalDraft.isEditingTopic;
  useEffect(() => {
    if (!topicContext) {
      return;
    }

    const isEditingInContext =
      topicContext === "modal" ? modalIsEditingTopic : inlineIsEditingTopic;
    if (isEditingInContext) {
      const target =
        topicInputRefs.current[topicContext] ??
        topicInputRefs.current.inline ??
        topicInputRefs.current.modal;
      target?.focus();
    }
  }, [topicContext, inlineIsEditingTopic, modalIsEditingTopic]);

  const handleSelectPost = (post) => {
    rememberHomeState();
    setSelectedPostId(post?.id ?? null);
  };

  const handleClosePostDetail = () => {
    setSelectedPostId(null);
    handleCloseCommentComposer();
    setInlineCommentValue("");
    setInlineComposerVisible(true);
  };

  const handleAddMediaClick = (context) => {
    const target = fileInputRefs.current[context];
    target?.click();
  };

  const handleFilesSelected = (context, event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const acceptedFiles = files.filter(
      (file) => file.type.startsWith("image/") || file.type.startsWith("video/")
    );

    if (!acceptedFiles.length) {
      event.target.value = "";
      return;
    }

    updateComposerDraft(context, (draft) => {
      const remainingSlots = Math.max(
        0,
        LIMITS.postMediaMaxItems - draft.mediaItems.length
      );
      const filesToInclude = acceptedFiles.slice(0, remainingSlots);

      return {
        ...draft,
        mediaItems: [
          ...draft.mediaItems,
          ...filesToInclude.map((file, index) => ({
            id: `${Date.now()}-${context}-${index}`,
            name: file.name,
            type: file.type.startsWith("video") ? "video" : "image",
            previewUrl: URL.createObjectURL(file),
          })),
        ],
        attachmentError: false,
      };
    });

    event.target.value = "";
  };

  const handleToggleLinkInput = (context = "inline") => {
    setLinkContext(context);
    updateComposerDraft(context, (draft) => ({
      ...draft,
      isAddingLink: !draft.isAddingLink,
      linkValue: "",
      attachmentError: false,
    }));
  };

  const handleStartTopicEditing = (context = "inline") => {
    setTopicContext(context);
    updateComposerDraft(context, (draft) => ({
      ...draft,
      topicDraft: draft.topicValue,
      isEditingTopic: true,
    }));
  };

  const handleConfirmTopic = (context = "inline") => {
    updateComposerDraft(context, (draft) => {
      const trimmed = draft.topicDraft.trim();
      return {
        ...draft,
        topicValue: trimmed,
        topicDraft: trimmed,
        isEditingTopic: false,
      };
    });
  };

  const handleCancelTopicEditing = (context = "inline") => {
    updateComposerDraft(context, (draft) => ({
      ...draft,
      topicDraft: draft.topicValue,
      isEditingTopic: false,
    }));
  };

  const handleRemoveTopic = (context = "inline") => {
    updateComposerDraft(context, (draft) => ({
      ...draft,
      topicValue: "",
      topicDraft: "",
      isEditingTopic: false,
    }));
  };

  const handleAddLink = (context = "inline") => {
    updateComposerDraft(context, (draft) => {
      const value = draft.linkValue.trim();
      if (!value) {
        return draft;
      }

      return {
        ...draft,
        linkItems: [
          ...draft.linkItems,
          {
            id: `${Date.now()}-${context}-${draft.linkItems.length}`,
            url: value,
          },
        ],
        linkValue: "",
        isAddingLink: false,
        attachmentError: false,
      };
    });
  };

  const handleRemoveAttachment = (context, collection, id) => {
    updateComposerDraft(context, (draft) => {
      if (collection === "media") {
        const removed = draft.mediaItems.find((item) => item.id === id);
        if (removed?.previewUrl) {
          URL.revokeObjectURL(removed.previewUrl);
        }

        return {
          ...draft,
          mediaItems: draft.mediaItems.filter((item) => item.id !== id),
        };
      }

      return {
        ...draft,
        linkItems: draft.linkItems.filter((item) => item.id !== id),
      };
    });
  };

  const handleToggleSubscription = (subscriptionId) => {
    setActiveSubscriptionId((current) =>
      current === subscriptionId ? null : subscriptionId
    );
  };

  const handleOpenSubscriptionsPanel = () => {
    // Conservamos la posición actual antes de navegar para garantizar que al
    // regresar desde "Siguiendo" la portada recupere el mismo punto de lectura.
    rememberHomeState();
    onNavigateSection?.("Siguiendo");
  };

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
    const payload = normalizeCommentPayload(submittedValue);
    const trimmed = (payload.text ?? "").trim();
    const targetPostId = post?.id ?? selectedPostRaw?.id ?? null;

    if (!trimmed || !targetPostId) {
      return;
    }

    setIsSubmittingInlineComment(true);

    try {
      const newComment = await createPostComment(targetPostId, {
        ...payload,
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

  const handleCommentDiscussionAddMediaClick = () => {
    commentDiscussionFileInputRef.current?.click();
  };

  const handleCommentDiscussionFilesSelected = (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const remainingSlots = Math.max(4 - commentDiscussionMediaItems.length, 0);
    if (remainingSlots <= 0) {
      event.target.value = "";
      return;
    }

    const mediaItems = files.slice(0, remainingSlots).map((file, index) => {
      const previewUrl = URL.createObjectURL(file);
      const isVideo = file.type?.startsWith("video");
      return {
        id: `comment-discussion-media-${Date.now()}-${index}`,
        url: previewUrl,
        previewUrl,
        type: isVideo ? "video" : "image",
        name: file.name,
      };
    });

    setCommentDiscussionMediaItems((previous) => [...previous, ...mediaItems]);
    setCommentDiscussionError(false);
    event.target.value = "";
  };

  const handleToggleCommentDiscussionLinkInput = () => {
    setIsAddingCommentDiscussionLink((previous) => !previous);
    setCommentDiscussionLinkValue("");
    setCommentDiscussionError(false);
  };

  const handleAddCommentDiscussionLink = () => {
    if (!commentDiscussionLinkValue.trim()) {
      return;
    }

    setCommentDiscussionLinkItems((previous) => [
      ...previous,
      {
        id: `comment-discussion-link-${Date.now()}-${previous.length}`,
        url: commentDiscussionLinkValue.trim(),
        label: commentDiscussionLinkValue.trim(),
      },
    ]);
    setCommentDiscussionLinkValue("");
    setIsAddingCommentDiscussionLink(false);
    setCommentDiscussionError(false);
  };

  const handleRemoveCommentDiscussionAttachment = (type, id) => {
    if (type === "media") {
      setCommentDiscussionMediaItems((previous) => {
        const target = previous.find((item) => item.id === id);
        if (target?.previewUrl) {
          URL.revokeObjectURL(target.previewUrl);
        }
        return previous.filter((item) => item.id !== id);
      });
      return;
    }

    setCommentDiscussionLinkItems((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  const publishComposer = async (context = "inline") => {
    const draft = composerDrafts[context] ?? createComposerDraft();
    const limitedMediaItems = draft.mediaItems.slice(0, LIMITS.postMediaMaxItems);
    const hasAttachments =
      limitedMediaItems.length > 0 || draft.linkItems.length > 0;
    const contentIsEmpty = !draft.contentValue.trim();
    const attachmentsAreEmpty = !hasAttachments;

    updateComposerDraft(context, (current) => ({
      ...current,
      contentError: contentIsEmpty,
      attachmentError: attachmentsAreEmpty,
    }));

    if (contentIsEmpty || attachmentsAreEmpty) {
      return false;
    }

    updateComposerDraft(context, (current) => ({
      ...current,
      isPublishing: true,
    }));

    const topic = draft.topicValue.trim();

    const payload = {
      topic: topic || null,
      text: draft.contentValue.trim(),
      media: limitedMediaItems.map((item) => ({
        id: item.id,
        name: item.name,
        type: item.type,
      })),
      links: draft.linkItems.map((item) => item.url),
    };

    try {
      const newPost = await createPost(payload);
      setPostCollection((previous) => [newPost, ...previous]);
      setTimeReference(Date.now());
      return true;
    } catch (error) {
      console.error("Error al publicar la noticia", error);
      return false;
    } finally {
      updateComposerDraft(context, (current) => ({
        ...current,
        isPublishing: false,
      }));
    }
  };

  const handleInlineSubmit = async (event) => {
    event.preventDefault();
    const published = await publishComposer("inline");
    if (published) {
      resetComposerState("inline");
    }
  };

  const handleModalSubmit = async (event) => {
    event.preventDefault();
    const published = await publishComposer("modal");
    if (published) {
      handleCloseModal({ published: true });
    }
  };

  const renderComposer = (variant, onSubmit) => {
    const isModal = variant === "modal";
    const composerClassNames = [
      styles.composer,
      isModal ? styles.composerModal : styles.composerInline,
    ];
    const isFocused = composerFocusState[variant];
    if (isFocused) {
      composerClassNames.push(styles.composerFocused);
    }
    const draft = composerDrafts[variant] ?? createComposerDraft();
    const limitedMediaItems = draft.mediaItems.slice(0, LIMITS.postMediaMaxItems);
    const hasAttachments =
      limitedMediaItems.length > 0 || draft.linkItems.length > 0;
    const canPublish = Boolean(draft.contentValue.trim()) && hasAttachments;
    const topicButtonTitle = draft.topicValue
      ? "Editar temática (opcional)"
      : "Añadir temática (opcional)";

    return (
      <form className={composerClassNames.join(" ")} onSubmit={onSubmit}>
        <div className={styles.composerBody}>
          <span className={styles.composerAvatar} aria-hidden="true">
            {CURRENT_USER.initials}
          </span>
          <div className={styles.composerFields}>
            <label
              className={`${styles.composerField} ${
                draft.contentError ? styles.composerFieldError : ""
              }`.trim()}
            >
              <textarea
                ref={(node) => {
                  composerTextareaRefs.current[variant] = node ?? null;
                  if (node) {
                    adjustTextareaHeight(variant);
                  }
                }}
                className={styles.composerTextarea}
                placeholder="¿Qué está pasando?"
                rows={1}
                maxLength={LIMITS.postContentMaxLength}
                value={draft.contentValue}
                onChange={(event) => {
                  const { value } = event.target;
                  updateComposerDraft(variant, (previousDraft) => ({
                    ...previousDraft,
                    contentValue: value,
                    contentError: value.trim()
                      ? false
                      : previousDraft.contentError,
                  }));
                  adjustTextareaHeight(variant);
                }}
                onFocus={() => {
                  setComposerFocusState((previous) => ({
                    ...previous,
                    [variant]: true,
                  }));
                }}
                onBlur={() => {
                  setComposerFocusState((previous) => ({
                    ...previous,
                    [variant]: false,
                  }));
                }}
                aria-invalid={draft.contentError || undefined}
              ></textarea>
            </label>
            {draft.contentError ? (
              <span
                className={`${styles.composerError} ${styles.composerFieldMessage}`.trim()}
                role="alert"
              >
                Describe la noticia. Este campo no puede quedar vacío.
              </span>
            ) : null}

            {/* Centralizamos la visualización/edición de la temática en un único componente reutilizable. */}
            <TagChip
              className={styles.composerTopicContainer}
              label={draft.topicValue}
              isEditing={draft.isEditingTopic}
              draftValue={draft.topicDraft}
              onDraftChange={(value) =>
                updateComposerDraft(variant, (previousDraft) => ({
                  ...previousDraft,
                  topicDraft: value,
                }))
              }
              onConfirm={() => handleConfirmTopic(variant)}
              onCancel={() => handleCancelTopicEditing(variant)}
              onRemove={() => handleRemoveTopic(variant)}
              onEditRequest={() => handleStartTopicEditing(variant)}
              placeholder="Escribe la temática..."
              maxLength={LIMITS.tagChipMaxLength}
              confirmLabel="Guardar"
              cancelLabel="Cancelar"
              removeAriaLabel="Quitar temática"
              chipAriaLabel="Haz clic para editar la temática"
              inputRef={(node) => {
                topicInputRefs.current[variant] = node ?? null;
              }}
            />

            {draft.isAddingLink ? (
              <div className={styles.composerLinkForm}>
                <input
                  ref={(node) => {
                    linkInputRefs.current[variant] = node ?? null;
                  }}
                  type="url"
                  value={draft.linkValue}
                  onChange={(event) =>
                    updateComposerDraft(variant, (previousDraft) => ({
                      ...previousDraft,
                      linkValue: event.target.value,
                    }))
                  }
                  placeholder="Pega aquí el enlace..."
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleAddLink(variant);
                    } else if (event.key === "Escape") {
                      event.preventDefault();
                      handleToggleLinkInput(variant);
                    }
                  }}
                  required
                />
                <div className={styles.composerLinkActions}>
                  <button
                    type="button"
                    className={styles.composerLinkCancel}
                    onClick={() => handleToggleLinkInput(variant)}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    className={styles.composerLinkConfirm}
                    onClick={() => handleAddLink(variant)}
                    disabled={!draft.linkValue.trim()}
                  >
                    Añadir
                  </button>
                </div>
              </div>
            ) : null}

            {limitedMediaItems.length > 0 ? (
              <div
                className={styles.composerMediaGrid}
                data-count={limitedMediaItems.length}
              >
                {limitedMediaItems.map((item) => (
                  <div key={item.id} className={styles.composerMediaItem}>
                    {item.type === "video" ? (
                      <video
                        src={item.previewUrl}
                        className={styles.composerMedia}
                        muted
                        loop
                        playsInline
                      ></video>
                    ) : (
                      <img
                        src={item.previewUrl}
                        alt={item.name}
                        className={styles.composerMedia}
                        loading="lazy"
                      />
                    )}
                    <button
                      type="button"
                      className={styles.composerRemoveAttachment}
                      onClick={() => handleRemoveAttachment(variant, "media", item.id)}
                      aria-label="Quitar archivo"
                    >
                      <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                    </button>
                  </div>
                ))}
              </div>
            ) : null}

            {draft.linkItems.length > 0 ? (
              <ul className={styles.composerLinkList}>
                {draft.linkItems.map((item) => (
                  <li key={item.id} className={styles.composerLinkItem}>
                    <span className={styles.composerLinkIcon} aria-hidden="true">
                      <i className="fa-solid fa-link"></i>
                    </span>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {item.url}
                    </a>
                    <button
                      type="button"
                      className={styles.composerRemoveLink}
                      onClick={() => handleRemoveAttachment(variant, "links", item.id)}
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

        <div className={styles.composerFooter}>
          <div className={styles.composerToolbar}>
            <button
              type="button"
              className={`${styles.composerActionButton} ${styles.composerActionButtonRequired}`.trim()}
              onClick={() => handleAddMediaClick(variant)}
              title="Añadir imagen o vídeo"
              aria-label="Añadir imagen o vídeo"
            >
              <i className="fa-regular fa-image" aria-hidden="true"></i>
            </button>
            <input
              ref={(node) => {
                fileInputRefs.current[variant] = node ?? null;
              }}
              type="file"
              accept="image/*,video/*"
              multiple
              className={styles.hiddenInput}
              onChange={(event) => handleFilesSelected(variant, event)}
              tabIndex={-1}
            />
            <button
              type="button"
              className={`${styles.composerActionButton} ${styles.composerActionButtonRequired}`.trim()}
              onClick={() => handleToggleLinkInput(variant)}
              title="Añadir enlace"
              aria-label="Añadir enlace"
              aria-pressed={draft.isAddingLink}
            >
              <i className="fa-solid fa-link" aria-hidden="true"></i>
            </button>
            <button
              type="button"
              className={`${styles.composerActionButton} ${styles.composerActionButtonOptional}`.trim()}
              onClick={() => {
                if (draft.isEditingTopic) {
                  topicInputRefs.current[variant]?.focus();
                } else {
                  handleStartTopicEditing(variant);
                }
              }}
              title={topicButtonTitle}
              aria-label={topicButtonTitle}
              aria-pressed={draft.isEditingTopic}
            >
              <i className="fa-solid fa-tag" aria-hidden="true"></i>
            </button>
          </div>
          <div className={styles.composerAttachmentFeedback}>
            <span className={styles.composerHelper}>
              Añade al menos un recurso multimedia o un enlace.
            </span>
            {draft.attachmentError ? (
              <span className={styles.composerError} role="alert">
                Añade al menos un recurso multimedia o un enlace. Este campo no
                puede quedar vacío.
              </span>
            ) : null}
          </div>
          <button
            type="submit"
            className={styles.composerSubmit}
            disabled={!canPublish || draft.isPublishing}
            aria-disabled={!canPublish || draft.isPublishing}
          >
            {draft.isPublishing ? "Publicando..." : "Publicar"}
          </button>
        </div>
      </form>
    );
  };

  const mainLayout = shouldRenderFullLayout ? (
    <div className={`${layoutStyles.page} ${styles.homePage}`}>
      <div className={`${layoutStyles.layout} ${styles.homeLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
          activeSection={activeSection}
          // Indicamos si el botón de perfil debe mostrarse activo. Solo ocurre
          // cuando la vista abierta corresponde al perfil de la redacción actual.
          isProfileNavActive={isProfileNavActive}
          onNavigate={handleNavClick}
          onAddNews={handleOpenModal}
          onLogout={handleLogout}
        />

        <div
          ref={scrollContainerRef}
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
            <section className={styles.feed} aria-label="Noticias más recientes">
              {selectedPost ? (
                <PostDetailPanel
                  className={styles.feedDetail}
                  post={selectedPost}
                  onBack={handleClosePostDetail}
                  backButtonAriaLabel="Volver al inicio"
                  showReplyButton={!isInlineComposerVisible}
                  replyLabel={
                    selectedConversationMode === "discursion"
                      ? "Aportar revisión"
                      : "Comentar"
                  }
                  onReply={() => handleOpenCommentComposer(selectedPost)}
                  postComponentProps={{
                    onOpenReply: handleOpenCommentComposer,
                    inlineComposerRef,
                    onComposerVisibilityChange: setInlineComposerVisible,
                    conversationMode: selectedConversationMode,
                    onConversationModeChange: (mode) =>
                      setConversationModeForPost(selectedPost?.id, mode),
                    inlineCommentValue,
                    onInlineCommentChange: setInlineCommentValue,
                    onInlineCommentSubmit: handleInlineCommentSubmit,
                    isInlineCommentSubmitting: isSubmittingInlineComment,
                    onOpenProfile: handleProfileOpen,
                  }}
                />
              ) : (
                <>
                  {/* Contenedor desplazable original del feed sin cabeceras añadidas. */}
                  <div className={styles.feedTimeline}>
                    {renderComposer("inline", handleInlineSubmit)}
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
                            onOpenProfile={handleProfileOpen}
                            conversationMode={resolveConversationMode(post.id)}
                            onConversationModeChange={(mode) =>
                              setConversationModeForPost(post.id, mode)
                            }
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
              </>
              )}
            </section>
          </div>

          <aside
            className={`${threeColumnStyles.threeColumnAside} ${styles.asideRail}`.trim()}
            aria-label="Panel de contexto"
          >
            <AsideSearch
              className={styles.asideSearch}
              onSubmit={handleAsideSearchSubmit}
            />
            <TrendPanel
              title="Tendencias del vecindario"
              titleId="home-trends-title"
              items={topExploreTrends}
              onAction={() => handleNavClick("Explorar")}
            />

            {/* Panel unificado de fuentes destacadas con biografías breves. */}
            <FeaturedSourcesPanel
              title="Fuentes destacadas"
              titleId="home-featured-sources-title"
              items={HOME_SOURCES}
              headerActionLabel="Ver todas"
              onHeaderAction={handleOpenSubscriptionsPanel}
              onItemClick={handleProfileOpen}
            />

          </aside>
        </div>
      </div>
    </div>
  ) : null;

  const isCommentDiscussionMode = commentComposerMode === "discursion";
  const commentModalPlaceholder = isCommentDiscussionMode
    ? "Comparte una discursión con evidencias..."
    : "Escribe tu comentario...";
  const commentModalAriaLabel = isCommentDiscussionMode
    ? "Redacta una discursión con evidencias adjuntas"
    : "Escribe tu comentario";
  const commentModalSubmitLabel = isSubmittingComment
    ? isCommentDiscussionMode
      ? "Publicando..."
      : "Enviando..."
    : isCommentDiscussionMode
      ? "Publicar revisión"
      : "Responder";

  const commentComposerModal = isHomeActive && commentComposerPost ? (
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
          <IconButton
            className={styles.commentModalClose}
            icon="fa-solid fa-xmark"
            label="Cerrar"
            onClick={handleCloseCommentComposer}
          />
        </header>
        <div className={styles.commentModalBody}>
          <div className={styles.commentModalContext}>
            <button
              type="button"
              className={styles.commentModalAvatar}
              onClick={() => handleProfileOpen(commentComposerPost)}
              aria-label={`Abrir perfil de ${commentComposerPost.displayName}`}
            >
              {commentComposerPost.initials}
            </button>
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
          <form
            className={`${styles.commentModalComposer} ${
              isCommentModalFocused ? styles.commentModalComposerFocused : ""
            }`.trim()}
            onSubmit={handleSubmitComment}
          >
            <div className={styles.commentModalComposerHeader}>
              <button
                type="button"
                className={`${styles.commentModalModeToggle} ${
                  isCommentDiscussionMode ? styles.commentModalModeToggleActive : ""
                }`.trim()}
                onClick={handleToggleCommentComposerMode}
                aria-pressed={isCommentDiscussionMode}
                aria-label="Alternar entre comentarios y discursiones"
              >
                <span className={styles.commentModalModeLabel}>
                  {isCommentDiscussionMode ? "Discursión" : "Comentarios"}
                </span>
                <i
                  className={`fa-solid fa-right-left ${styles.commentModalModeIcon}`}
                  aria-hidden="true"
                ></i>
              </button>

              {isCommentDiscussionMode ? (
                <div
                  className={styles.commentModalIntentGroup}
                  role="group"
                  aria-label="Elegir tipo de discursión"
                >
                  {[{ id: "aclarar", label: "Aclarar" }, { id: "refutar", label: "Refutar" }].map(
                    (option) => (
                      <button
                        key={option.id}
                        type="button"
                        className={`${styles.commentModalIntentButton} ${
                          commentDiscussionIntent === option.id
                            ? styles.commentModalIntentButtonActive
                            : ""
                        }`.trim()}
                        onClick={() => setCommentDiscussionIntent(option.id)}
                        aria-pressed={commentDiscussionIntent === option.id}
                      >
                        {option.label}
                      </button>
                    )
                  )}
                </div>
              ) : null}
            </div>
            <div className={styles.commentModalComposerBody}>
              <span
                className={`${styles.commentModalAvatar} ${styles.commentModalComposerAvatar}`}
                aria-hidden="true"
              >
                {CURRENT_USER.initials}
              </span>
              <div className={styles.commentModalComposerFields}>
                <label className={styles.commentModalComposerField}>
                  <textarea
                    value={commentValue}
                    onChange={(event) => setCommentValue(event.target.value)}
                    placeholder={commentModalPlaceholder}
                    rows={1}
                    aria-label={commentModalAriaLabel}
                    className={styles.commentModalComposerTextarea}
                    onFocus={() => setIsCommentModalFocused(true)}
                    onBlur={() => setIsCommentModalFocused(false)}
                  ></textarea>
                </label>
              </div>
            </div>
            {isCommentDiscussionMode ? (
              <div className={styles.commentModalDiscussionArea}>
                <div className={styles.commentModalToolbarRow}>
                  <div className={styles.commentModalToolbar}>
                    <button
                      type="button"
                      className={`${styles.commentModalActionButton} ${styles.commentModalActionButtonRequired}`.trim()}
                      onClick={handleCommentDiscussionAddMediaClick}
                      title="Añadir imagen o vídeo"
                      aria-label="Añadir imagen o vídeo"
                    >
                      <i className="fa-regular fa-image" aria-hidden="true"></i>
                    </button>
                    <input
                      ref={commentDiscussionFileInputRef}
                      type="file"
                      accept="image/*,video/*"
                      multiple
                      className={styles.hiddenInput}
                      onChange={handleCommentDiscussionFilesSelected}
                      tabIndex={-1}
                    />
                    <button
                      type="button"
                      className={`${styles.commentModalActionButton} ${styles.commentModalActionButtonRequired}`.trim()}
                      onClick={handleToggleCommentDiscussionLinkInput}
                      title="Añadir enlace"
                      aria-label="Añadir enlace"
                      aria-pressed={isAddingCommentDiscussionLink}
                    >
                      <i className="fa-solid fa-link" aria-hidden="true"></i>
                    </button>
                  </div>
                </div>

                {isAddingCommentDiscussionLink ? (
                  <div className={styles.commentModalLinkInputRow}>
                    <input
                      type="url"
                      value={commentDiscussionLinkValue}
                      onChange={(event) =>
                        setCommentDiscussionLinkValue(event.target.value)
                      }
                      placeholder="Pega un enlace comprobable"
                      aria-label="Introduce un enlace de referencia"
                    />
                    <div className={styles.commentModalLinkActions}>
                      <button
                        type="button"
                        className={styles.commentModalLinkCancel}
                        onClick={handleToggleCommentDiscussionLinkInput}
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        className={styles.commentModalLinkConfirm}
                        onClick={handleAddCommentDiscussionLink}
                        disabled={!commentDiscussionLinkValue.trim()}
                      >
                        Añadir
                      </button>
                    </div>
                  </div>
                ) : null}

                {commentDiscussionMediaItems.length ? (
                  <div
                    className={styles.commentModalMediaGrid}
                    data-count={commentDiscussionMediaItems.length}
                  >
                    {commentDiscussionMediaItems.map((item) => (
                      <figure
                        key={item.id}
                        className={styles.commentModalMediaItem}
                        aria-label={item.name ?? "Adjunto"}
                      >
                        {item.type === "video" ? (
                          <video
                            src={item.previewUrl || item.url}
                            className={styles.commentModalMedia}
                            controls
                            playsInline
                          ></video>
                        ) : (
                          <img
                            src={item.previewUrl || item.url}
                            alt={item.name ?? "Adjunto"}
                            className={styles.commentModalMedia}
                            loading="lazy"
                          />
                        )}
                        <button
                          type="button"
                          className={styles.commentModalRemoveAttachment}
                          onClick={() =>
                            handleRemoveCommentDiscussionAttachment("media", item.id)
                          }
                          aria-label={`Eliminar ${
                            item.type === "video" ? "video" : "imagen"
                          } adjunta`}
                        >
                          <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                        </button>
                      </figure>
                    ))}
                  </div>
                ) : null}

                {commentDiscussionLinkItems.length ? (
                  <ul className={styles.commentModalLinkList}>
                    {commentDiscussionLinkItems.map((item) => (
                      <li key={item.id} className={styles.commentModalLinkItem}>
                        <i
                          className={`fa-solid fa-link ${styles.commentModalLinkIcon}`}
                          aria-hidden="true"
                        ></i>
                        <a href={item.url} target="_blank" rel="noreferrer">
                          {item.label ?? item.url}
                        </a>
                        <button
                          type="button"
                          className={styles.commentModalRemoveLink}
                          onClick={() =>
                            handleRemoveCommentDiscussionAttachment("link", item.id)
                          }
                          aria-label="Eliminar enlace"
                        >
                          <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}

                <div className={styles.commentModalHelperRow}>
                  <span className={styles.commentModalHelper}>
                    Añade al menos un recurso multimedia o un enlace.
                  </span>
                  {commentDiscussionError ? (
                    <span className={styles.commentModalError} role="alert">
                      Debes adjuntar pruebas visibles para publicar una discursión.
                    </span>
                  ) : null}
                </div>
              </div>
            ) : null}
            <div className={styles.commentModalComposerFooter}>
              <button
                type="submit"
                className={styles.commentModalPrimary}
                disabled={
                  !commentValue.trim() ||
                  isSubmittingComment ||
                  (isCommentDiscussionMode && !commentDiscussionHasEvidence)
                }
              >
                {commentModalSubmitLabel}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  ) : null;

  const composerModal = isModalOpen ? (
    <div
      className={styles.modalOverlay}
      role="presentation"
      onClick={() => handleCloseModal({ published: false })}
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
          <span className={styles.modalTitle}>Crear noticia</span>
          <IconButton
            className={styles.modalClose}
            icon="fa-solid fa-xmark"
            label="Cerrar"
            onClick={() => handleCloseModal({ published: false })}
          />
        </header>
        {renderComposer("modal", handleModalSubmit)}
      </div>
    </div>
  ) : null;

  return (
    <>
      {mainLayout}
      {commentComposerModal}
      {composerModal}
    </>
  );
}
