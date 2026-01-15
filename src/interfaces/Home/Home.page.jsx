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
import { useFeedback } from "../../shared/contexts/FeedbackContext";
import {
  getMediaValidationMessage,
  validateMediaFile,
} from "../../shared/utils/mediaValidation";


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

const createComposerEntry = () => ({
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
});

// Genera el estado base que el compositor utiliza por cada contexto (inline/modal)
// para que las interacciones del modal no afecten a la vista principal.
const createComposerDraft = () => ({
  ...createComposerEntry(),
  pages: [],
  activePageIndex: null,
  isPublishing: false,
});

const resolveComposerMediaItems = (media, attachments = [], prefix = "post") => {
  const items = [];
  const pushItem = (source, index, isPrimary = false) => {
    if (!source) return;
    const url =
      (typeof source === "string" && source) ||
      source?.url ||
      source?.previewUrl ||
      source?.src;
    if (!url) return;

    const rawType = source?.type ?? "";
    const inferredType =
      typeof rawType === "string" && rawType.startsWith("video")
        ? "video"
        : rawType === "video"
        ? "video"
        : "image";
    const name =
      source?.name ||
      source?.alt ||
      `${isPrimary ? "principal" : "media"}-${index + 1}`;

    items.push({
      id: source?.id ?? `${prefix}-media-${index}`,
      name,
      type: inferredType,
      previewUrl: url,
      aspectRatio: source?.aspectRatio ?? null,
      objectFit: source?.objectFit ?? null,
    });
  };

  pushItem(media, 0, true);
  attachments.forEach((item, index) => pushItem(item, index + 1));

  return items;
};

const resolveComposerLinkItems = (links = [], prefix = "post") =>
  links
    .map((link, index) => {
      const url = typeof link === "string" ? link : link?.url;
      if (!url) return null;
      return {
        id: `${prefix}-link-${index}`,
        url,
      };
    })
    .filter(Boolean);

const CROP_RATIO_OPTIONS = [
  {
    id: "square",
    label: "Recorte cuadrado (1:1)",
    aspectLabel: "1 / 1",
    ratio: 1,
  },
  {
    id: "portrait",
    label: "Recorte vertical (4:5)",
    aspectLabel: "4 / 5",
    ratio: 4 / 5,
  },
  {
    id: "landscape",
    label: "Recorte horizontal (16:9)",
    aspectLabel: "16 / 9",
    ratio: 16 / 9,
  },
];

const normalizeRatioLabel = (label) =>
  typeof label === "string" ? label.replace(/\s+/g, "") : "";

const findCropOptionByAspect = (label) => {
  if (!label) return null;
  const normalizedLabel = normalizeRatioLabel(label);
  return (
    CROP_RATIO_OPTIONS.find(
      (option) => normalizeRatioLabel(option.aspectLabel) === normalizedLabel
    ) ?? null
  );
};

const buildComposerEntryFromPost = (entry, prefix = "post") => ({
  ...createComposerEntry(),
  contentValue: entry?.text ?? "",
  topicValue: entry?.tone ?? "",
  topicDraft: entry?.tone ?? "",
  mediaItems: resolveComposerMediaItems(entry?.media, entry?.attachments?.media, prefix),
  linkItems: resolveComposerLinkItems(entry?.attachments?.links, prefix),
});

const buildComposerDraftFromPost = (post) => ({
  ...buildComposerEntryFromPost(post, post?.id ?? "post"),
  pages: Array.isArray(post?.pages)
    ? post.pages.map((page, index) =>
        buildComposerEntryFromPost(page, `${post?.id ?? "post"}-page-${index}`)
      )
    : [],
  activePageIndex: null,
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
  initialSelectedPostId = null,
  onRememberState,
  onOpenProfile,
  isProfileNavActive = false,
  onSubmitGlobalSearch,
  renderOnlyComposer = false,
  composerPresetPost = null,
} = {}) {
  const [postCollection, setPostCollection] = useState([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [postsError, setPostsError] = useState(null);
  const [timeReference, setTimeReference] = useState(() => Date.now());
  const [isModalOpen, setIsModalOpen] = useState(false);
  // Estados independientes para el compositor inline y el modal.
  const [composerDrafts, setComposerDrafts] = useState(() => ({
    inline: createComposerDraft(),
    modal: createComposerDraft(),
  }));
  const [selectedPostId, setSelectedPostId] = useState(initialSelectedPostId);
  const [detailConversationMode, setDetailConversationMode] = useState("comentarios");
  const composerTextareaRefs = useRef({ inline: null, modal: null });
  const [linkContext, setLinkContext] = useState("inline");
  const [topicContext, setTopicContext] = useState("inline");
  const [composerFocusState, setComposerFocusState] = useState({
    inline: false,
    modal: false,
  });
  const [cropModalState, setCropModalState] = useState(null);
  const [cropEditorState, setCropEditorState] = useState(null);
  const [isCropCloseConfirmOpen, setIsCropCloseConfirmOpen] = useState(false);
  const fileInputRefs = useRef({ inline: null, modal: null });
  const linkInputRefs = useRef({ inline: null, modal: null });
  const topicInputRefs = useRef({ inline: null, modal: null });
  const cropContainerRef = useRef(null);
  const cropDragStateRef = useRef(null);
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const [activeSubscriptionId, setActiveSubscriptionId] = useState(null);
  const { showFeedback } = useFeedback();
  // Referencia al contenedor desplazable principal para recordar la posición de lectura.
  const scrollContainerRef = useRef(null);
  const latestScrollTopRef = useRef(initialScrollTop);

  const didRestoreInitialScrollRef = useRef(false);
  const pendingInitialScrollTopRef = useRef(initialScrollTop ?? 0);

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

  const updateComposerEntry = useCallback((context, recipe) => {
    setComposerDrafts((previous) => {
      const currentDraft = previous[context] ?? createComposerDraft();
      const activeIndex = currentDraft.activePageIndex;

      if (activeIndex == null) {
        const nextEntry = recipe({ ...currentDraft });
        return {
          ...previous,
          [context]: {
            ...currentDraft,
            ...nextEntry,
          },
        };
      }

      const pages = [...currentDraft.pages];
      const currentPage = pages[activeIndex] ?? createComposerEntry();
      const nextPage = recipe({ ...currentPage });
      pages[activeIndex] = nextPage;

      return {
        ...previous,
        [context]: {
          ...currentDraft,
          pages,
        },
      };
    });
  }, []);

  const updateComposerEntryByIndex = useCallback((context, pageIndex, recipe) => {
    setComposerDrafts((previous) => {
      const currentDraft = previous[context] ?? createComposerDraft();

      if (pageIndex == null) {
        return {
          ...previous,
          [context]: {
            ...currentDraft,
            ...recipe({ ...currentDraft }),
          },
        };
      }

      const pages = [...currentDraft.pages];
      const currentPage = pages[pageIndex] ?? createComposerEntry();
      const nextPage = recipe({ ...currentPage });
      pages[pageIndex] = nextPage;

      return {
        ...previous,
        [context]: {
          ...currentDraft,
          pages,
        },
      };
    });
  }, []);

  const resolveComposerEntry = useCallback((draft) => {
    if (draft.activePageIndex == null) {
      return draft;
    }

    return draft.pages[draft.activePageIndex] ?? createComposerEntry();
  }, []);

  const inlineDraft = composerDrafts.inline;
  const modalDraft = composerDrafts.modal;
  const inlineEntry = resolveComposerEntry(inlineDraft);
  const modalEntry = resolveComposerEntry(modalDraft);

  const getComposerEntries = useCallback(
    (draft) => [draft, ...(draft.pages ?? [])],
    []
  );

  const evaluateComposerEntry = useCallback((entry) => {
    const limitedMediaItems = entry.mediaItems.slice(0, LIMITS.postMediaMaxItems);
    const hasAttachments =
      limitedMediaItems.length > 0 || entry.linkItems.length > 0;
    const contentIsEmpty = !entry.contentValue.trim();
    const attachmentsAreEmpty = !hasAttachments;

    return {
      limitedMediaItems,
      hasAttachments,
      contentIsEmpty,
      attachmentsAreEmpty,
    };
  }, []);

  const posts = useMemo(
    () => postCollection.map((post) => decoratePost(post, timeReference)),
    [postCollection, timeReference]
  );
  const selectedPost = posts.find((post) => post.id === selectedPostId) ?? null;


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

    useEffect(() => {
      // Solo capturamos el initialScrollTop mientras NO hayamos restaurado todavía.
      if (didRestoreInitialScrollRef.current) return;

      const next = Number.isFinite(initialScrollTop) ? initialScrollTop : 0;
      pendingInitialScrollTopRef.current = next;
    }, [initialScrollTop]);


  // Construye un snapshot reutilizable de la posición y permite almacenarlo en la app.
  const rememberHomeState = useCallback(
    (overrides = {}) => {
      const node = scrollContainerRef.current;
      const currentScrollTop = node?.scrollTop ?? latestScrollTopRef.current ?? 0;
      const snapshot = {
        scrollTop: currentScrollTop,
        selectedPostId,
        ...overrides,
      };

      latestScrollTopRef.current = currentScrollTop;
      onRememberState?.(snapshot);
      return snapshot;
    },
    [onRememberState, selectedPostId]
  );


useEffect(() => {
  if (initialSelectedPostId == null) return;
  setSelectedPostId((current) => (current == null ? initialSelectedPostId : current));
}, [initialSelectedPostId]);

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
  if (!shouldRenderFullLayout || selectedPost) return;
  const node = scrollContainerRef.current;
  if (!node) return;

  // ✅ Solo restauramos una vez por montaje
  if (didRestoreInitialScrollRef.current) return;

  const targetScrollTop = pendingInitialScrollTopRef.current ?? 0;
  const currentScrollTop = node.scrollTop ?? 0;

  if (Math.abs(currentScrollTop - targetScrollTop) <= 1) {
    latestScrollTopRef.current = currentScrollTop;
    didRestoreInitialScrollRef.current = true;
    return;
  }

  const previousBehavior = node.style.scrollBehavior;
  node.style.scrollBehavior = "auto";
  node.scrollTop = targetScrollTop;
  node.style.scrollBehavior = previousBehavior;

  latestScrollTopRef.current = node.scrollTop ?? targetScrollTop;
  didRestoreInitialScrollRef.current = true;
}, [selectedPost, shouldRenderFullLayout]);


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

  const handleEditPost = useCallback((postToEdit) => {
    if (!postToEdit) {
      return;
    }
    setComposerDrafts((previous) => ({
      ...previous,
      modal: buildComposerDraftFromPost(postToEdit),
    }));
    setComposerFocusState((previous) => ({
      ...previous,
      modal: false,
    }));
    setIsModalOpen(true);
  }, []);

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
        const revokeEntryMedia = (entry) => {
          entry.mediaItems.forEach((item) => {
            if (item.previewUrl) {
              URL.revokeObjectURL(item.previewUrl);
            }
          });
        };

        revokeEntryMedia(draftToReset);
        draftToReset.pages.forEach((page) => revokeEntryMedia(page));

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
      if (composerPresetPost) {
        setComposerDrafts((previous) => ({
          ...previous,
          modal: buildComposerDraftFromPost(composerPresetPost),
        }));
      } else {
        resetComposerState("modal");
      }
      handleOpenModal();
      onComposerIntentHandled?.();
    }
  }, [
    shouldOpenComposer,
    composerPresetPost,
    onComposerIntentHandled,
    resetComposerState,
  ]);

  const handleCloseModal = (options = {}) => {
    setIsModalOpen(false);
    resetComposerState("modal");
    onComposerClosed?.(options);
  };

  const inlineIsAddingLink = inlineEntry.isAddingLink;
  const modalIsAddingLink = modalEntry.isAddingLink;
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
  }, [adjustTextareaHeight, inlineDraft.activePageIndex, inlineEntry.contentValue]);

  useEffect(() => {
    if (!isModalOpen) {
      return;
    }
    adjustTextareaHeight("modal");
  }, [
    adjustTextareaHeight,
    isModalOpen,
    modalDraft.activePageIndex,
    modalEntry.contentValue,
  ]);

  const inlineIsEditingTopic = inlineEntry.isEditingTopic;
  const modalIsEditingTopic = modalEntry.isEditingTopic;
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
    setDetailConversationMode("comentarios");
  };

  const handleOpenDiscussionShortcut = (post) => {
    rememberHomeState();
    setSelectedPostId(post?.id ?? null);
    setDetailConversationMode("discursion");
  };

  const handleClosePostDetail = () => {
  setSelectedPostId(null);
  setDetailConversationMode("comentarios");

  requestAnimationFrame(() => {
    const node = scrollContainerRef.current;
    if (node) {
      node.scrollTop = latestScrollTopRef.current ?? 0;
    }
  });
};

  const computeCenteredCrop = useCallback((ratio) => {
    const rect = cropContainerRef.current?.getBoundingClientRect();
    if (!rect || !ratio) {
      return {
        x: 0,
        y: 0,
        width: 1,
        height: 1,
      };
    }

    const containerRatio = rect.width / rect.height;
    let width = 1;
    let height = 1;

    if (containerRatio > ratio) {
      width = ratio / containerRatio;
      height = 1;
    } else {
      width = 1;
      height = containerRatio / ratio;
    }

    return {
      x: (1 - width) / 2,
      y: (1 - height) / 2,
      width,
      height,
    };
  }, []);

  const handleOpenCropModal = useCallback(
    (context, pageIndex, item) => {
      if (!item || item.type !== "image") {
        return;
      }

      const autoOption = findCropOptionByAspect(item.aspectRatio);
      const defaultCropState = {
        aspectId: autoOption?.id ?? "original",
        aspectRatio: autoOption?.ratio ?? null,
        zoom: 1,
        rect: {
          x: 0,
          y: 0,
          width: 1,
          height: 1,
        },
      };

      setCropModalState({
        context,
        pageIndex,
        itemId: item.id,
        previewUrl: item.previewUrl,
        name: item.name,
        aspectRatio: item.aspectRatio ?? null,
        autoOptionId: autoOption?.id ?? null,
        autoAspectRatio: autoOption?.ratio ?? null,
      });
      setCropEditorState(item.crop ? { ...item.crop } : defaultCropState);
    },
    []
  );

  const handleCloseCropModal = useCallback(() => {
    setCropModalState(null);
    setCropEditorState(null);
    setIsCropCloseConfirmOpen(false);
  }, []);

  const handleRequestCloseCropModal = useCallback(() => {
    if (!cropModalState) {
      return;
    }
    setIsCropCloseConfirmOpen(true);
  }, [cropModalState]);

  const handleCancelCropClose = useCallback(() => {
    setIsCropCloseConfirmOpen(false);
  }, []);

  const handleConfirmCropClose = useCallback(() => {
    handleCloseCropModal();
  }, [handleCloseCropModal]);

  const handleConfirmCrop = useCallback(() => {
    if (!cropModalState || !cropEditorState) {
      return;
    }

    updateComposerEntryByIndex(
      cropModalState.context,
      cropModalState.pageIndex,
      (entry) => ({
        ...entry,
        mediaItems: entry.mediaItems.map((item) =>
          item.id === cropModalState.itemId
            ? {
                ...item,
                crop: {
                  ...cropEditorState,
                },
              }
            : item
        ),
      })
    );
    handleCloseCropModal();
  }, [cropEditorState, cropModalState, handleCloseCropModal, updateComposerEntryByIndex]);

  const handleSelectCropRatio = useCallback(
    (ratioOption) => {
      if (!ratioOption) {
        return;
      }

      setCropEditorState((previous) => {
        if (!previous) return previous;
        return {
          ...previous,
          aspectId: ratioOption.id,
          aspectRatio: ratioOption.ratio,
          rect: computeCenteredCrop(ratioOption.ratio),
        };
      });
    },
    [computeCenteredCrop]
  );

  const handleResetCrop = useCallback(() => {
    if (!cropModalState) {
      return;
    }

    setCropEditorState({
      aspectId: cropModalState.autoOptionId ?? "original",
      aspectRatio: cropModalState.autoAspectRatio ?? null,
      zoom: 1,
      rect: {
        x: 0,
        y: 0,
        width: 1,
        height: 1,
      },
    });
  }, [cropModalState]);

  const handleCropPointerDown = useCallback(
    (event) => {
      if (!cropEditorState) {
        return;
      }

      event.preventDefault();
      const rect = cropContainerRef.current?.getBoundingClientRect();
      if (!rect) {
        return;
      }

      cropDragStateRef.current = {
        startX: event.clientX,
        startY: event.clientY,
        originX: cropEditorState.rect.x,
        originY: cropEditorState.rect.y,
        width: cropEditorState.rect.width,
        height: cropEditorState.rect.height,
        containerWidth: rect.width,
        containerHeight: rect.height,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [cropEditorState]
  );

  const handleCropPointerMove = useCallback((event) => {
    const dragState = cropDragStateRef.current;
    if (!dragState) {
      return;
    }

    const deltaX = (event.clientX - dragState.startX) / dragState.containerWidth;
    const deltaY = (event.clientY - dragState.startY) / dragState.containerHeight;
    const nextX = Math.min(
      Math.max(dragState.originX + deltaX, 0),
      1 - dragState.width
    );
    const nextY = Math.min(
      Math.max(dragState.originY + deltaY, 0),
      1 - dragState.height
    );

    setCropEditorState((previous) =>
      previous
        ? {
            ...previous,
            rect: {
              ...previous.rect,
              x: nextX,
              y: nextY,
            },
          }
        : previous
    );
  }, []);

  const handleCropPointerUp = useCallback((event) => {
    if (!cropDragStateRef.current) {
      return;
    }

    cropDragStateRef.current = null;
    event.currentTarget.releasePointerCapture(event.pointerId);
  }, []);

  useEffect(() => {
    if (!cropModalState || !cropEditorState?.aspectRatio) {
      return;
    }

    if (
      cropEditorState.rect.width !== 1 ||
      cropEditorState.rect.height !== 1
    ) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      setCropEditorState((previous) => {
        if (!previous?.aspectRatio) {
          return previous;
        }
        if (
          previous.rect.width !== 1 ||
          previous.rect.height !== 1
        ) {
          return previous;
        }

        return {
          ...previous,
          rect: computeCenteredCrop(previous.aspectRatio),
        };
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [cropEditorState, cropModalState, computeCenteredCrop]);


  const handleAddMediaClick = (context) => {
    const target = fileInputRefs.current[context];
    target?.click();
  };

  const handleFilesSelected = async (context, event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const acceptedFiles = files.filter(
      (file) => file.type.startsWith("image/") || file.type.startsWith("video/")
    );

    if (!acceptedFiles.length) {
      event.target.value = "";
      return;
    }

    const validationResults = await Promise.all(
      acceptedFiles.map(async (file) => {
        try {
          const result = await validateMediaFile(file);
          return { file, ...result };
        } catch (error) {
          console.error("No se pudo validar el archivo multimedia", error);
          return { file, isValid: false, reason: "format" };
        }
      })
    );

    const validFiles = validationResults.filter((result) => result.isValid);
    const invalidFiles = validationResults.filter((result) => !result.isValid);

    if (invalidFiles.length) {
      invalidFiles.forEach((result) => {
        showFeedback?.({
          message: getMediaValidationMessage(result.file, result.reason),
        });
      });
    }

    updateComposerEntry(context, (draft) => {
      const remainingSlots = Math.max(
        0,
        LIMITS.postMediaMaxItems - draft.mediaItems.length
      );
      const filesToInclude = validFiles.slice(0, remainingSlots);

      return {
        ...draft,
        mediaItems: [
          ...draft.mediaItems,
          ...filesToInclude.map((result, index) => ({
            id: `${Date.now()}-${context}-${index}`,
            name: result.file.name,
            type: result.file.type.startsWith("video") ? "video" : "image",
            previewUrl: URL.createObjectURL(result.file),
            aspectRatio: result.aspectRatio ?? null,
            objectFit: result.objectFit ?? null,
          })),
        ],
        attachmentError: false,
      };
    });

    event.target.value = "";
  };

  const handleToggleLinkInput = (context = "inline") => {
    setLinkContext(context);
    updateComposerEntry(context, (draft) => ({
      ...draft,
      isAddingLink: !draft.isAddingLink,
      linkValue: "",
      attachmentError: false,
    }));
  };

  const handleStartTopicEditing = (context = "inline") => {
    setTopicContext(context);
    updateComposerEntry(context, (draft) => ({
      ...draft,
      topicDraft: draft.topicValue,
      isEditingTopic: true,
    }));
  };

  const handleConfirmTopic = (context = "inline") => {
    updateComposerEntry(context, (draft) => {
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
    updateComposerEntry(context, (draft) => ({
      ...draft,
      topicDraft: draft.topicValue,
      isEditingTopic: false,
    }));
  };

  const handleRemoveTopic = (context = "inline") => {
    updateComposerEntry(context, (draft) => ({
      ...draft,
      topicValue: "",
      topicDraft: "",
      isEditingTopic: false,
    }));
  };

  const handleAddLink = (context = "inline") => {
    updateComposerEntry(context, (draft) => {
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
    updateComposerEntry(context, (draft) => {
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

  const handleSelectComposerPage = (context, pageIndex = null) => {
    updateComposerDraft(context, (draft) => {
      const currentIndex = draft.activePageIndex;
      const hasCurrentPage = currentIndex != null;
      const currentPage = hasCurrentPage ? draft.pages[currentIndex] : null;
      const isCurrentPageBlank =
        hasCurrentPage &&
        currentPage &&
        !currentPage.contentValue.trim() &&
        currentPage.mediaItems.length === 0 &&
        currentPage.linkItems.length === 0 &&
        !currentPage.topicValue.trim();
      const nextPages = isCurrentPageBlank
        ? draft.pages.filter((_, index) => index !== currentIndex)
        : draft.pages;

      let nextActiveIndex = pageIndex;
      if (isCurrentPageBlank && pageIndex != null) {
        nextActiveIndex =
          pageIndex > currentIndex ? pageIndex - 1 : pageIndex;
      }

      return {
        ...draft,
        pages: nextPages,
        activePageIndex: nextActiveIndex,
      };
    });
  };

  const handleAddComposerPage = (context) => {
    updateComposerDraft(context, (draft) => {
      const pages = [...draft.pages, createComposerEntry()];
      return {
        ...draft,
        pages,
        activePageIndex: pages.length - 1,
      };
    });
  };

  const handleRemoveActiveComposerPage = (context) => {
    updateComposerDraft(context, (draft) => {
      const currentIndex = draft.activePageIndex;
      if (currentIndex == null) {
        return draft;
      }

      const pageToRemove = draft.pages[currentIndex];
      pageToRemove?.mediaItems.forEach((item) => {
        if (item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
      });

      return {
        ...draft,
        pages: draft.pages.filter((_, index) => index !== currentIndex),
        activePageIndex: null,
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

  const handleDetailPostUpdate = useCallback((updatedPost) => {
    if (!updatedPost?.id) {
      return;
    }

    setPostCollection((previous) =>
      previous.map((entry) => (entry.id === updatedPost.id ? updatedPost : entry))
    );
    setTimeReference(Date.now());
  }, []);

  const publishComposer = async (context = "inline") => {
    const draft = composerDrafts[context] ?? createComposerDraft();
    const entries = getComposerEntries(draft);
    let hasErrors = false;

    entries.forEach((entry) => {
      const { contentIsEmpty, attachmentsAreEmpty } = evaluateComposerEntry(entry);
      if (contentIsEmpty || attachmentsAreEmpty) {
        hasErrors = true;
      }
    });

    updateComposerDraft(context, (current) => {
      const nextPages = current.pages.map((page, index) => {
        const target = entries[index + 1] ?? page;
        const { contentIsEmpty, attachmentsAreEmpty } = evaluateComposerEntry(target);
        return {
          ...page,
          contentError: contentIsEmpty,
          attachmentError: attachmentsAreEmpty,
        };
      });

      const { contentIsEmpty, attachmentsAreEmpty } = evaluateComposerEntry(current);

      return {
        ...current,
        contentError: contentIsEmpty,
        attachmentError: attachmentsAreEmpty,
        pages: nextPages,
      };
    });

    if (hasErrors) {
      return false;
    }

    updateComposerDraft(context, (current) => ({
      ...current,
      isPublishing: true,
    }));

    const topic = draft.topicValue.trim();
    const { limitedMediaItems } = evaluateComposerEntry(draft);

    const payload = {
      topic: topic || null,
      text: draft.contentValue.trim(),
      media: limitedMediaItems.map((item) => ({
        id: item.id,
        name: item.name,
        type: item.type,
        previewUrl: item.previewUrl,
        aspectRatio: item.aspectRatio ?? null,
        objectFit: item.objectFit ?? null,
      })),
      links: draft.linkItems.map((item) => item.url),
      pages: draft.pages.map((page, index) => {
        const { limitedMediaItems: pageMediaItems } = evaluateComposerEntry(page);
        const pageTopic = page.topicValue.trim();
        return {
          id: `draft-page-${context}-${index}-${Date.now()}`,
          topic: pageTopic || null,
          text: page.contentValue.trim(),
          media: pageMediaItems.map((item) => ({
            id: item.id,
            name: item.name,
            type: item.type,
            previewUrl: item.previewUrl,
            aspectRatio: item.aspectRatio ?? null,
            objectFit: item.objectFit ?? null,
          })),
          links: page.linkItems.map((item) => item.url),
        };
      }),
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
    const activeEntry = resolveComposerEntry(draft);
    const hasInvalidEntries = getComposerEntries(draft).some((entry) => {
      const { contentIsEmpty, attachmentsAreEmpty } = evaluateComposerEntry(entry);
      return contentIsEmpty || attachmentsAreEmpty;
    });
    const canPublish = !hasInvalidEntries;
    const { contentIsEmpty, attachmentsAreEmpty } = evaluateComposerEntry(
      activeEntry
    );
    const canAddPage = !contentIsEmpty && !attachmentsAreEmpty;
    const hasPages = draft.pages.length > 0;
    const topicButtonTitle = activeEntry.topicValue
      ? "Editar temática (opcional)"
      : "Añadir temática (opcional)";
    const composerEntries = [
      { entry: draft, pageIndex: null },
      ...draft.pages.map((page, index) => ({
        entry: page,
        pageIndex: index,
      })),
    ];
    const renderComposerFooter = () => (
      <div className={`${styles.composerFooter} ${styles.composerEntryFooter}`.trim()}>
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
            aria-pressed={activeEntry.isAddingLink}
          >
            <i className="fa-solid fa-link" aria-hidden="true"></i>
          </button>
          <button
            type="button"
            className={`${styles.composerActionButton} ${styles.composerActionButtonOptional}`.trim()}
            onClick={() => {
              if (activeEntry.isEditingTopic) {
                topicInputRefs.current[variant]?.focus();
              } else {
                handleStartTopicEditing(variant);
              }
            }}
            title={topicButtonTitle}
            aria-label={topicButtonTitle}
            aria-pressed={activeEntry.isEditingTopic}
          >
            <i className="fa-solid fa-tag" aria-hidden="true"></i>
          </button>
        </div>
        <div className={styles.composerAttachmentFeedback}>
          <span className={styles.composerHelper}>
            Añade al menos un recurso multimedia o un enlace.
          </span>
          {activeEntry.attachmentError ? (
            <span className={styles.composerError} role="alert">
              Añade al menos un recurso multimedia o un enlace. Este campo no
              puede quedar vacío.
            </span>
          ) : null}
        </div>
        <button
          type="button"
          className={styles.composerAddPage}
          onClick={() => {
            if (canAddPage) {
              handleAddComposerPage(variant);
            }
          }}
          title="Añade una nueva página a esta noticia"
          aria-label="Añadir página"
          aria-disabled={!canAddPage}
          disabled={!canAddPage}
        >
          <i className="fa-solid fa-plus" aria-hidden="true"></i>
        </button>
        <button
          type="submit"
          className={styles.composerSubmit}
          disabled={!canPublish || draft.isPublishing}
          aria-disabled={!canPublish || draft.isPublishing}
        >
          {draft.isPublishing ? "Publicando..." : "Publicar"}
        </button>
      </div>
    );

    return (
      <form className={composerClassNames.join(" ")} onSubmit={onSubmit}>
        <div className={styles.composerBody}>
          <span className={styles.composerAvatar} aria-hidden="true">
            {CURRENT_USER.initials}
          </span>
          <div className={styles.composerFields}>
            {composerEntries.map(({ entry, pageIndex }) => {
              const isActive = draft.activePageIndex === pageIndex;
              const { limitedMediaItems } = evaluateComposerEntry(entry);
              const entryLabel =
                pageIndex == null ? "#0" : `#${pageIndex + 1}`;
              const entryBadgeClassName =
                pageIndex == null
                  ? styles.composerEntryBadgeMaster
                  : styles.composerEntryBadgePage;
              const entryClassName = `${styles.composerEntry} ${
                !isActive ? styles.composerEntryInactive : ""
              }`.trim();
              const handleEntryClick = () => {
                if (!isActive) {
                  handleSelectComposerPage(variant, pageIndex);
                }
              };

              return (
                <div
                  key={pageIndex ?? "master"}
                  className={entryClassName}
                  onClick={handleEntryClick}
                  role={!isActive ? "button" : undefined}
                  tabIndex={!isActive ? 0 : undefined}
                  onKeyDown={(event) => {
                    if (isActive) {
                      return;
                    }
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      handleEntryClick();
                    }
                  }}
                >
                  {hasPages ? (
                    <div className={styles.composerEntryHeader}>
                      <span
                        className={`${styles.composerEntryBadge} ${entryBadgeClassName}`.trim()}
                      >
                        {entryLabel}
                      </span>
                      {pageIndex != null && isActive ? (
                        <button
                          type="button"
                          className={styles.composerEntryRemovePage}
                          onClick={(event) => {
                            event.stopPropagation();
                            handleRemoveActiveComposerPage(variant);
                          }}
                          aria-label="Eliminar página"
                        >
                          <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                  {isActive ? (
                    <>
                      <label
                        className={`${styles.composerField} ${
                          entry.contentError ? styles.composerFieldError : ""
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
                          value={entry.contentValue}
                          onChange={(event) => {
                            const { value } = event.target;
                            updateComposerEntry(variant, (previousDraft) => ({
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
                          aria-invalid={entry.contentError || undefined}
                        ></textarea>
                      </label>
                      {entry.contentError ? (
                        <span
                          className={`${styles.composerError} ${styles.composerFieldMessage}`.trim()}
                          role="alert"
                        >
                          Describe la noticia. Este campo no puede quedar vacío.
                        </span>
                      ) : null}
                      <span
                        className={`${styles.composerDivider} ${
                          isFocused ? styles.composerDividerVisible : ""
                        }`.trim()}
                        aria-hidden="true"
                      ></span>

                      {/* Centralizamos la visualización/edición de la temática en un único componente reutilizable. */}
                      <TagChip
                        className={styles.composerTopicContainer}
                        label={entry.topicValue}
                        isEditing={entry.isEditingTopic}
                        draftValue={entry.topicDraft}
                        onDraftChange={(value) =>
                          updateComposerEntry(variant, (previousDraft) => ({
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

                      {entry.isAddingLink ? (
                        <div className={styles.composerLinkForm}>
                          <input
                            ref={(node) => {
                              linkInputRefs.current[variant] = node ?? null;
                            }}
                            type="url"
                            value={entry.linkValue}
                            onChange={(event) =>
                              updateComposerEntry(variant, (previousDraft) => ({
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
                              disabled={!entry.linkValue.trim()}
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
                            <div
                              key={item.id}
                              className={styles.composerMediaItem}
                              style={
                                item.aspectRatio
                                  ? { "--media-aspect-ratio": item.aspectRatio }
                                  : undefined
                              }
                            >
                              {item.type === "video" ? (
                                <video
                                  src={item.previewUrl}
                                  className={styles.composerMedia}
                                  style={
                                    item.objectFit
                                      ? { objectFit: item.objectFit }
                                      : undefined
                                  }
                                  muted
                                  loop
                                  playsInline
                                ></video>
                              ) : (
                                <img
                                  src={item.previewUrl}
                                  alt={item.name}
                                  className={styles.composerMedia}
                                  style={
                                    item.objectFit
                                      ? { objectFit: item.objectFit }
                                      : undefined
                                  }
                                  loading="lazy"
                                />
                              )}
                              {item.type === "image" ? (
                                <button
                                  type="button"
                                  className={styles.composerCropAttachment}
                                  onClick={() =>
                                    handleOpenCropModal(
                                      variant,
                                      draft.activePageIndex,
                                      item
                                    )
                                  }
                                  aria-label="Seleccionar recorte"
                                  title="Seleccionar recorte"
                                >
                                  <i className="fa-solid fa-crop" aria-hidden="true"></i>
                                </button>
                              ) : null}
                              <button
                                type="button"
                                className={styles.composerRemoveAttachment}
                                onClick={() =>
                                  handleRemoveAttachment(variant, "media", item.id)
                                }
                                aria-label="Quitar archivo"
                              >
                                <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : null}

                      {entry.linkItems.length > 0 ? (
                        <ul className={styles.composerLinkList}>
                          {entry.linkItems.map((item) => (
                            <li key={item.id} className={styles.composerLinkItem}>
                              <span
                                className={styles.composerLinkIcon}
                                aria-hidden="true"
                              >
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
                                onClick={() =>
                                  handleRemoveAttachment(variant, "links", item.id)
                                }
                                aria-label="Quitar enlace"
                              >
                                <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      {renderComposerFooter()}
                    </>
                  ) : (
                    <>
                      {entry.topicValue ? (
                        <span className={styles.composerTopicStatic}>
                          {entry.topicValue}
                        </span>
                      ) : null}
                      {entry.contentValue ? (
                        <p className={styles.composerEntryText}>
                          {entry.contentValue}
                        </p>
                      ) : null}
                      {limitedMediaItems.length > 0 ? (
                        <div
                          className={styles.composerMediaGrid}
                          data-count={limitedMediaItems.length}
                        >
                          {limitedMediaItems.map((item) => (
                            <div
                              key={item.id}
                              className={styles.composerMediaItem}
                              style={
                                item.aspectRatio
                                  ? { "--media-aspect-ratio": item.aspectRatio }
                                  : undefined
                              }
                            >
                              {item.type === "video" ? (
                                <video
                                  src={item.previewUrl}
                                  className={styles.composerMedia}
                                  style={
                                    item.objectFit
                                      ? { objectFit: item.objectFit }
                                      : undefined
                                  }
                                  muted
                                  loop
                                  playsInline
                                ></video>
                              ) : (
                                <img
                                  src={item.previewUrl}
                                  alt={item.name}
                                  className={styles.composerMedia}
                                  style={
                                    item.objectFit
                                      ? { objectFit: item.objectFit }
                                      : undefined
                                  }
                                  loading="lazy"
                                />
                              )}
                            </div>
                          ))}
                        </div>
                      ) : null}
                      {entry.linkItems.length > 0 ? (
                        <ul className={styles.composerLinkList}>
                          {entry.linkItems.map((item) => (
                            <li key={item.id} className={styles.composerLinkItem}>
                              <span
                                className={styles.composerLinkIcon}
                                aria-hidden="true"
                              >
                                <i className="fa-solid fa-link"></i>
                              </span>
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {item.url}
                              </a>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </>
                  )}
                </div>
              );
            })}
          </div>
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
                  backButtonAriaLabel="Volver al inicio"
                  onBack={handleClosePostDetail}
                  onCreateComment={createPostComment}
                  onPostUpdate={handleDetailPostUpdate}
                  onEditPost={handleEditPost}
                  onOpenProfile={handleProfileOpen}
                  visibilityRootRef={scrollContainerRef}
                  initialConversationMode={detailConversationMode}
                  autoFocusComposer={detailConversationMode === "discursion"}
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
                        <span className={styles.subscriptionNoticeAccent} aria-hidden="true"></span>
                        <span className={styles.subscriptionNoticeText}>
                          Mostrando noticias de <strong>{activeSubscription.displayName}</strong>.
                        </span>
                        <button
                          type="button"
                          className={styles.subscriptionNoticeAction}
                          onClick={() => handleToggleSubscription(activeSubscription.id)}
                          aria-label="Quitar filtro de noticias"
                        >
                          Quitar filtro
                        </button>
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
                            onOpenDiscussion={handleOpenDiscussionShortcut}
                            onEditPost={handleEditPost}
                            onOpenProfile={handleProfileOpen}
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
              onItemClick={(item) => {
                const resolvedProfile = getProfileByHandle(item.handle, item);
                handleProfileOpen(resolvedProfile ?? item);
              }}
            />

          </aside>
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

  const cropModal = cropModalState ? (
    <div
      className={styles.modalOverlay}
      role="presentation"
      onClick={handleRequestCloseCropModal}
    >
      <div
        className={styles.cropModal}
        role="dialog"
        aria-modal="true"
        aria-label="Seleccionar recorte"
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <header className={styles.cropModalHeader}>
          <span className={styles.modalTitle}>Seleccionar recorte</span>
          <IconButton
            className={styles.modalClose}
            icon="fa-solid fa-xmark"
            label="Cerrar"
            onClick={handleRequestCloseCropModal}
          />
        </header>
        <div className={styles.cropModalBody}>
          <div className={styles.cropStage} ref={cropContainerRef}>
            <img
              src={cropModalState.previewUrl}
              alt={cropModalState.name}
              className={styles.cropImage}
              style={
                cropEditorState?.zoom
                  ? { transform: `scale(${cropEditorState.zoom})` }
                  : undefined
              }
              loading="lazy"
            />
            {cropEditorState ? (
              <div
                className={styles.cropSelection}
                style={{
                  left: `${cropEditorState.rect.x * 100}%`,
                  top: `${cropEditorState.rect.y * 100}%`,
                  width: `${cropEditorState.rect.width * 100}%`,
                  height: `${cropEditorState.rect.height * 100}%`,
                }}
                onPointerDown={handleCropPointerDown}
                onPointerMove={handleCropPointerMove}
                onPointerUp={handleCropPointerUp}
              ></div>
            ) : null}
          </div>
          <div className={styles.cropControls}>
            <div className={styles.cropRatioControls}>
              {CROP_RATIO_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`${styles.cropControlButton} ${
                    cropEditorState?.aspectId === option.id
                      ? styles.cropControlButtonActive
                      : ""
                  }`.trim()}
                  onClick={() => handleSelectCropRatio(option)}
                  title={option.label}
                  aria-label={option.label}
                >
                  <span
                    className={styles.cropRatioIcon}
                    data-ratio={option.id}
                  ></span>
                </button>
              ))}
              <button
                type="button"
                className={styles.cropControlButton}
                onClick={handleResetCrop}
                title="Restablecer recorte"
                aria-label="Restablecer recorte"
              >
                <i className="fa-solid fa-rotate-left" aria-hidden="true"></i>
              </button>
            </div>
            <div className={styles.cropZoomControl}>
              <i className="fa-solid fa-magnifying-glass-minus" aria-hidden="true"></i>
              <input
                type="range"
                min="1"
                max="2.5"
                step="0.05"
                value={cropEditorState?.zoom ?? 1}
                onChange={(event) =>
                  setCropEditorState((previous) =>
                    previous
                      ? {
                          ...previous,
                          zoom: Number(event.target.value),
                        }
                      : previous
                  )
                }
                aria-label="Zoom de la imagen"
              />
              <i className="fa-solid fa-magnifying-glass-plus" aria-hidden="true"></i>
            </div>
            <button
              type="button"
              className={styles.cropConfirmButton}
              onClick={handleConfirmCrop}
            >
              Confirmar
            </button>
          </div>
        </div>
      </div>
    </div>
  ) : null;

  const cropCloseConfirmModal = isCropCloseConfirmOpen ? (
    <div className={styles.confirmOverlay} role="presentation">
      <div
        className={styles.confirmModal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="crop-close-confirm-title"
        aria-describedby="crop-close-confirm-description"
      >
        <header className={styles.confirmHeader}>
          <h2 id="crop-close-confirm-title" className={styles.confirmTitle}>
            Descartar ajustes
          </h2>
          <IconButton
            className={styles.modalClose}
            icon="fa-solid fa-xmark"
            label="Cerrar"
            onClick={handleCancelCropClose}
          />
        </header>
        <p id="crop-close-confirm-description" className={styles.confirmMessage}>
          Si cierras ahora, se perderán los cambios del recorte. ¿Quieres continuar?
        </p>
        <div className={styles.confirmActions}>
          <button
            type="button"
            className={styles.confirmSecondaryButton}
            onClick={handleCancelCropClose}
          >
            Cancelar
          </button>
          <button
            type="button"
            className={styles.confirmPrimaryButton}
            onClick={handleConfirmCropClose}
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      {mainLayout}
      {composerModal}
      {cropModal}
      {cropCloseConfirmModal}
    </>
  );
}
