import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import avatarIndicatorStyles from "../../shared/styles/AvatarPresenceIndicator.module.css";
import modalStyles from "../../shared/styles/ModalEditor.module.css";
import styles from "./Profile.module.css";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import { Post } from "../../components/Post";
import { PostDetailPanel } from "../../components/PostDetailPanel";
import { PostMediaViewer } from "../../components/PostMediaViewer";
import AsideSearch from "../../components/AsideSearch";
import TagChip from "../../components/TagChip";
import IconButton from "../../components/IconButton";
import { MediaCropModal } from "../../components/MediaCropModal";
import { TabsNav } from "../../components/TabsNav";
import { OpinionList } from "../../components/OpinionList";
import { OpinionDetailPanel } from "../../components/OpinionDetailPanel";
import tagChipStyles from "../../components/TagChip/TagChip.module.css";
import ConfirmationDialog from "../../components/ConfirmationDialog";
import { formatNumber } from "../../shared/utils/date";
import { getLinkLabel } from "../../shared/utils/links";
import { useFeedback } from "../../shared/contexts/FeedbackContext";
import { useUserLists } from "../../shared/contexts/UserListsContext";
import useParallelAsideScroll from "../../shared/utils/useParallelAsideScroll";
import { LISTS_OVERVIEW } from "../../shared/data/lists";
import { getOpinionsByProfileHandle } from "../../shared/data/opinions";
import {
  CURRENT_PROFILE_HANDLE,
  getProfileByHandle,
  normalizeProfileHandle,
} from "../../shared/data/profiles";
import { LIMITS } from "../../shared/config/constants";
import { getForosByMemberHandle } from "../Foros/Foros.data";

const MAX_PROFILE_TAGS = LIMITS.profileHighlightTagsMax; // Número máximo de coberturas destacadas permitidas.

const AVATAR_CROP_OPTIONS = [
  {
    id: "square",
    label: "Recorte cuadrado (1:1)",
    aspectLabel: "1 / 1",
    ratio: 1,
  },
];

const COVER_CROP_OPTIONS = [
  {
    id: "banner",
    label: "Recorte horizontal (3:1)",
    aspectLabel: "3 / 1",
    ratio: 3,
  },
];


// Genera una fotografía editable del perfil incluyendo campos derivados para
// previsualizar y subir imágenes desde el selector de archivos.
const buildEditableProfileSnapshot = (sourceProfile) => {
  const baseProfile = sourceProfile ?? {};

  return {
    ...baseProfile,
    displayName: baseProfile.displayName ?? "",
    bio: baseProfile.bio ?? "",
    location: baseProfile.location ?? "",
    website: baseProfile.website ?? "",
    email: baseProfile.email ?? "",
    avatarCrop: baseProfile.avatarCrop ?? null,
    coverCrop: baseProfile.coverCrop ?? null,
    highlights: Array.isArray(baseProfile.highlights) ? [...baseProfile.highlights] : [],
    // Las coberturas destacadas se copian para evitar mutar el perfil original
    // cuando el usuario interactúa con el modal de edición.
    tags: Array.isArray(baseProfile.tags) ? [...baseProfile.tags] : [],
    avatarUrl: baseProfile.avatarUrl ?? null,
    coverImage: baseProfile.coverImage ?? null,
    avatarPreview: baseProfile.avatarUrl ?? null,
    coverPreview: baseProfile.coverImage ?? null,
    avatarFile: null,
    coverFile: null,
  };
};

export default function ProfilePage({
  activeSection,
  onNavigateSection,
  onLogout,
  onOpenProfile,
  onCloseProfile,
  showProfileBackButton = false,
  profileHandle,
  fallbackProfile,
  initialScrollTop = 0,
  initialSelectedPostId = null,
  initialSelectedOpinionId = null,
  initialActiveTab = "posts",
  onRememberState,
  isProfileNavActive = false,
  onRequestAddNews,
  onPrefillExploreSearch,
  onSubmitGlobalSearch,
}) {
  // Referencia al contenedor principal desplazable para poder restaurar la
  // posición cuando se regresa desde otra vista.
  const scrollContainerRef = useRef(null);
  const asideRef = useRef(null);
  const latestScrollTopRef = useRef(initialScrollTop);
  const pendingScrollTopRef = useRef(initialScrollTop ?? 0);
  const didRestoreScrollRef = useRef(false);
  const didRememberRef = useRef(false);
  const didHydrateSelectedPostRef = useRef(false);
  const didHydrateSelectedOpinionRef = useRef(false);
  // Identificador de la publicación cuyo detalle se está consultando dentro del perfil.
  const [selectedPostId, setSelectedPostId] = useState(initialSelectedPostId);
  const [selectedOpinionId, setSelectedOpinionId] = useState(initialSelectedOpinionId);
  const [detailConversationMode, setDetailConversationMode] = useState("comentarios");
  const [activeTab, setActiveTab] = useState(initialActiveTab);
  const [profileCropModal, setProfileCropModal] = useState(null);
  const [profileMediaViewer, setProfileMediaViewer] = useState(null);
  // Determina si se ha abierto el panel de detalle para condicionar los efectos
  // del scroll y ocultar el timeline cuando la conversación toma el control.
  const isDetailOpen = selectedPostId != null || selectedOpinionId != null;

  useParallelAsideScroll({ asideRef, scrollContainerRef });

  // Normalizamos el identificador para garantizar que todas las rutas internas
  // utilizan el mismo formato de manejos (con @ y en minúsculas).
  const normalizedHandle = useMemo(
    () => normalizeProfileHandle(profileHandle, fallbackProfile?.handle ?? CURRENT_PROFILE_HANDLE),
    [profileHandle, fallbackProfile]
  );

  const buildCropImageStyle = useCallback((crop) => {
    if (!crop?.rect) {
      return undefined;
    }

    const centerX = (crop.rect.x + crop.rect.width / 2) * 100;
    const centerY = (crop.rect.y + crop.rect.height / 2) * 100;
    const style = {
      transformOrigin: `${centerX}% ${centerY}%`,
    };

    if (crop.zoom && crop.zoom !== 1) {
      style.transform = `scale(${crop.zoom})`;
    }

    return style;
  }, []);


  useEffect(() => {
    didHydrateSelectedPostRef.current = false;
    didRestoreScrollRef.current = false;
    pendingScrollTopRef.current = Number.isFinite(initialScrollTop) ? initialScrollTop : 0;
  }, [initialScrollTop, normalizedHandle]);

const prevHandleRef = useRef(normalizedHandle);

useEffect(() => {
  // Solo rehidratamos el tab cuando CAMBIA el perfil.
  if (prevHandleRef.current !== normalizedHandle) {
    setActiveTab(initialActiveTab ?? "posts");
    prevHandleRef.current = normalizedHandle;
  }
}, [normalizedHandle, initialActiveTab]);



  // Resolvemos el perfil a partir del registro compartido combinando los datos
  // enriquecidos con la información mínima de respaldo recibida de la vista origen.
  const profile = useMemo(
    () => getProfileByHandle(normalizedHandle, fallbackProfile),
    [normalizedHandle, fallbackProfile]
  );

  const { lists: savedLists, saveList, removeList } = useUserLists();
  const { showFeedback } = useFeedback();

  // Valores derivados que se reutilizan en etiquetas accesibles y para
  // restaurar preferencias originales del perfil cuando cambia la vista.
  const profileDisplayName = profile?.displayName ?? "este perfil";
  const normalizedProfileHandle = normalizedHandle?.toLowerCase();
  const isOwnProfile =
    normalizedProfileHandle === CURRENT_PROFILE_HANDLE.toLowerCase();
  const profileInitialFollowing = profile?.isFollowing ?? false;
  const profileNotificationsEnabled = profile?.notificationsEnabled ?? false;
  const handleOpenProfileMediaViewer = useCallback((type) => {
    if (!profile) {
      return;
    }

    const isAvatar = type === "avatar";
    const mediaUrl = isAvatar ? profile.avatarUrl : profile.coverImage;
    if (!mediaUrl) {
      return;
    }

    setProfileMediaViewer({
      type,
      mediaUrl,
      alt: isAvatar
        ? `Avatar de ${profile.displayName}`
        : profile.coverAlt ?? "Imagen de cabecera del perfil",
    });
  }, [profile]);

  const handleCloseProfileMediaViewer = useCallback(() => {
    setProfileMediaViewer(null);
  }, []);
  const profileViewerPost = useMemo(() => {
    if (!profileMediaViewer || !profile) {
      return null;
    }

    return {
      id: profile.id ?? "profile-media",
      displayName: profile.displayName ?? "",
      handle: profile.handle ?? "",
      initials: profile.initials ?? "",
      avatarUrl: profile.avatarUrl ?? null,
      avatarColor: profile.avatarColor ?? null,
      text: "",
      postedAt: profile.joined ?? "",
      media: null,
      attachments: {
        media: [],
        links: [],
      },
      comments: [],
      stats: {
        replies: 0,
        retweets: 0,
        likes: 0,
        dislikes: 0,
        views: 0,
      },
    };
  }, [profile, profileMediaViewer]);
  const profileViewerMediaItems = useMemo(() => {
    if (!profileMediaViewer) {
      return [];
    }

    return [
      {
        id: `profile-media-${profileMediaViewer.type}`,
        type: "image",
        url: profileMediaViewer.mediaUrl,
        alt: profileMediaViewer.alt,
        objectFit: "cover",
        mediaRole: profileMediaViewer.type === "avatar" ? "avatar" : "cover",
      },
    ];
  }, [profileMediaViewer]);
  const reputationValue = Math.min(
    120,
    Math.max(0, Number(profile?.reputation ?? 0))
  );
  // Reputación normalizada respecto al máximo (120).
  // Necesitamos:
  // - un porcentaje (0..100%) para recortar visualmente el tramo pintado.
  // - una fracción (0..1) para que Firefox pueda mantener el degradado “calibrado” a 0..120
  //   aunque el ::-moz-range-progress solo mida hasta el thumb (evita que el degradado se comprima).
  const reputationFrac = Math.min(1, Math.max(0, reputationValue / 120));
  // Evita divisiones por 0 en CSS (Firefox) cuando el valor es 0.
  const reputationPercent = `${Math.round(reputationFrac * 100)}%`;

  // Control del modal de edición.
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isEditCloseConfirmOpen, setIsEditCloseConfirmOpen] = useState(false);
  // Estado local que mantiene una copia editable del perfil incluyendo las
  // previsualizaciones de las imágenes seleccionadas desde disco.
  const [editableProfile, setEditableProfile] = useState(() =>
    buildEditableProfileSnapshot(profile)
  );
  // Gestiona qué cobertura se está editando y su valor provisional para
  // replicar la experiencia del compositor de noticias.
  const [editingTagIndex, setEditingTagIndex] = useState(null);
  const [tagDraft, setTagDraft] = useState("");
  const [tagInitialValue, setTagInitialValue] = useState("");

  const currentCoverTags = editableProfile.tags ?? [];
  const canAddMoreCoverTags = currentCoverTags.length < MAX_PROFILE_TAGS;
  const canAddMoreHighlights =
    (editableProfile.highlights ?? []).length < LIMITS.profileHighlightsMax;

  // Estado local de seguimiento y notificaciones (mismo patrón que Siguiendo)
  // Estado local de seguimiento/notificaciones y referencia que memoriza la
  // última preferencia de avisos para recuperarla al volver a seguir el perfil.
  const [isFollowing, setIsFollowing] = useState(profileInitialFollowing);
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    profileNotificationsEnabled
  );
  const notificationsPreferenceRef = useRef(profileNotificationsEnabled);
  const [isUnfollowConfirmOpen, setIsUnfollowConfirmOpen] = useState(false);
  const [isReputationDialogOpen, setIsReputationDialogOpen] = useState(false);

  // Alterna el estado de seguir/dejar de seguir con confirmación opcional
  const handleToggleFollow = useCallback(() => {
    if (isFollowing) {
      setIsUnfollowConfirmOpen(true);
      return;
    }

    setIsFollowing(true);
    setNotificationsEnabled(notificationsPreferenceRef.current ?? true);
  }, [isFollowing]);

  const handleCancelUnfollow = useCallback(() => {
    setIsUnfollowConfirmOpen(false);
  }, []);

  const handleConfirmUnfollow = useCallback(() => {
    notificationsPreferenceRef.current = notificationsEnabled;
    setIsFollowing(false);
    setNotificationsEnabled(false);
    setIsUnfollowConfirmOpen(false);
  }, [notificationsEnabled]);

  // Alterna las notificaciones (solo si sigues al perfil)
  const handleToggleNotifications = useCallback(() => {
    if (!isFollowing) return;
    setNotificationsEnabled((prev) => !prev);
  }, [isFollowing]);

  const handleOpenReputationDialog = useCallback((event) => {
    event?.stopPropagation();
    setIsReputationDialogOpen(true);
  }, []);

  const handleCloseReputationDialog = useCallback(() => {
    setIsReputationDialogOpen(false);
  }, []);


  // Referencias ocultas a los inputs file para emular el comportamiento de
  // Twitter/X al pulsar sobre la cámara.
  const avatarFileInputRef = useRef(null);
  const coverFileInputRef = useRef(null);
  const coverTagInputRef = useRef(null);
  // Derivamos las previsualizaciones actuales para que el modal siempre
  // refleje la misma imagen que se muestra en la cabecera pública del perfil.
  const currentCoverPreview = editableProfile.coverPreview ?? profile.coverImage ?? null;
  const currentAvatarPreview = editableProfile.avatarPreview ?? profile.avatarUrl ?? null;

  // Abre el modal con la info actual
  const handleOpenEditModal = useCallback(() => {
    const snapshot = buildEditableProfileSnapshot(profile);
    snapshot.coverPreview = profile?.coverImage ?? null;
    snapshot.avatarPreview = profile?.avatarUrl ?? null;
    setEditableProfile(snapshot);
    setEditingTagIndex(null);
    setTagDraft("");
    setTagInitialValue("");
    setIsEditModalOpen(true);
  }, [profile]);


  // Cierra el modal
  const handleCloseEditModal = useCallback(() => {
    setIsEditModalOpen(false);
    setEditingTagIndex(null);
    setTagDraft("");
    setTagInitialValue("");
    setIsEditCloseConfirmOpen(false);
  }, []);

  const handleRequestCloseEditModal = useCallback(() => {
    setIsEditCloseConfirmOpen(true);
  }, []);

  const handleCancelEditClose = useCallback(() => {
    setIsEditCloseConfirmOpen(false);
  }, []);

  const handleConfirmEditClose = useCallback(() => {
    handleCloseEditModal();
  }, [handleCloseEditModal]);

  // Guarda los cambios (de momento solo localmente)
  const handleSaveProfileChanges = useCallback(() => {
    // Normalizamos los datos del formulario eliminando espacios y registros vacíos.
    const sanitizedHighlights = Array.isArray(editableProfile.highlights)
      ? editableProfile.highlights.map((highlight) => highlight.trim()).filter(Boolean)
      : [];
    const sanitizedTags = Array.isArray(editableProfile.tags)
      ? editableProfile.tags.map((tag) => tag.trim()).filter(Boolean)
      : [];
    const { avatarPreview, coverPreview, avatarFile, coverFile, ...profileFields } = editableProfile;
    const updatedProfile = {
      ...profile,
      ...profileFields,
      avatarUrl: avatarPreview ?? null,
      coverImage: coverPreview ?? profile.coverImage ?? null,
      highlights: sanitizedHighlights,
      tags: sanitizedTags,
    };

    // Aquí podrías enviar datos al backend en el futuro.
    Object.assign(profile, updatedProfile);
    // Actualizamos la instantánea editable con los datos consolidados.
    setEditableProfile(
      buildEditableProfileSnapshot({
        ...updatedProfile,
        highlights: sanitizedHighlights,
        tags: sanitizedTags,
      })
    );
    setIsEditModalOpen(false);
  }, [editableProfile, profile]);

  // Permite modificar un reconocimiento concreto manteniendo la inmutabilidad del estado.
  const handleHighlightChange = useCallback((index, value) => {
    setEditableProfile((currentProfile) => {
      const nextHighlights = Array.isArray(currentProfile.highlights)
        ? [...currentProfile.highlights]
        : [];
      nextHighlights[index] = value;
      return { ...currentProfile, highlights: nextHighlights };
    });
  }, []);

  // Agrega un nuevo reconocimiento vacío para que el usuario pueda completarlo.
  const handleAddHighlight = useCallback(() => {
    setEditableProfile((currentProfile) => {
      const nextHighlights = currentProfile.highlights ?? [];
      if (nextHighlights.length >= LIMITS.profileHighlightsMax) {
        return currentProfile;
      }

      return {
        ...currentProfile,
        highlights: [...nextHighlights, ""],
      };
    });
  }, []);

  // Elimina un reconocimiento específico según su posición en la lista.
  const handleRemoveHighlight = useCallback((index) => {
    setEditableProfile((currentProfile) => {
      const nextHighlights = (currentProfile.highlights ?? []).filter(
        (_, highlightIndex) => highlightIndex !== index
      );
      return { ...currentProfile, highlights: nextHighlights };
    });
  }, []);

  // Alta, edición y eliminación de coberturas destacadas replicando el patrón
  // del compositor de la portada y respetando el máximo permitido.
  // del compositor de la portada y respetando el máximo permitido.
  const handleAddCoverTag = useCallback(() => {
    const nextIndex = editableProfile.tags?.length ?? 0;
    if (nextIndex >= MAX_PROFILE_TAGS) {
      return;
    }
    if (nextIndex >= MAX_PROFILE_TAGS) {
      return;
    }
    setEditableProfile((currentProfile) => ({
      ...currentProfile,
      tags: [...(currentProfile.tags ?? []), ""],
    }));
    setEditingTagIndex(nextIndex);
    setTagDraft("");
    setTagInitialValue("");
  }, [editableProfile.tags]);

  const handleStartEditingCoverTag = useCallback(
    (index) => {
      const currentTags = editableProfile.tags ?? [];
      if (index < 0 || index >= currentTags.length) {
        return;
      }
      setEditingTagIndex(index);
      setTagDraft(currentTags[index] ?? "");
      setTagInitialValue(currentTags[index] ?? "");
    },
    [editableProfile.tags]
  );

  const handleConfirmCoverTag = useCallback(() => {
    if (editingTagIndex == null) {
      return;
    }
    const trimmed = tagDraft.trim();
    if (!trimmed) {
      return;
    }
    setEditableProfile((currentProfile) => {
      const nextTags = [...(currentProfile.tags ?? [])];
      if (editingTagIndex < 0 || editingTagIndex >= nextTags.length) {
        return currentProfile;
      }
      nextTags[editingTagIndex] = trimmed;
      return { ...currentProfile, tags: nextTags };
    });
    setEditingTagIndex(null);
    setTagDraft("");
    setTagInitialValue("");
  }, [editingTagIndex, tagDraft]);

  const handleCancelCoverTagEditing = useCallback(() => {
    if (editingTagIndex == null) {
      return;
    }
    const originalValue = tagInitialValue ?? "";
    if (!originalValue.trim()) {
      setEditableProfile((currentProfile) => ({
        ...currentProfile,
        tags: (currentProfile.tags ?? []).filter(
          (_, tagIndex) => tagIndex !== editingTagIndex
        ),
      }));
    } else {
      setEditableProfile((currentProfile) => {
        const nextTags = [...(currentProfile.tags ?? [])];
        if (editingTagIndex < 0 || editingTagIndex >= nextTags.length) {
          return currentProfile;
        }
        nextTags[editingTagIndex] = originalValue;
        return { ...currentProfile, tags: nextTags };
      });
    }
    setEditingTagIndex(null);
    setTagDraft("");
    setTagInitialValue("");
  }, [editingTagIndex, tagInitialValue]);

  const handleRemoveCoverTag = useCallback((index) => {
    setEditableProfile((currentProfile) => ({
      ...currentProfile,
      tags: (currentProfile.tags ?? []).filter((_, tagIndex) => tagIndex !== index),
    }));
    setEditingTagIndex((currentIndex) => {
      if (currentIndex == null) {
        return null;
      }
      if (currentIndex === index) {
        setTagDraft("");
        setTagInitialValue("");
        return null;
      }
      return currentIndex > index ? currentIndex - 1 : currentIndex;
    });
  }, []);

  // Dispara el selector nativo para actualizar el avatar.
  const handleRequestAvatarFile = useCallback(() => {
    avatarFileInputRef.current?.click();
  }, []);

  // Dispara el selector nativo para actualizar el banner.
  const handleRequestCoverFile = useCallback(() => {
    coverFileInputRef.current?.click();
  }, []);

  const handleOpenProfileCropModal = useCallback((type, previewUrl, name, file) => {
    const aspectOptions = type === "avatar" ? AVATAR_CROP_OPTIONS : COVER_CROP_OPTIONS;
    const autoOption = aspectOptions[0] ?? null;
    const selectionShape = type === "avatar" ? "circle" : "rect";

    setProfileCropModal({
      type,
      previewUrl,
      name,
      file,
      aspectOptions,
      autoOption,
      selectionShape,
      initialCrop: null,
    });
  }, []);

  // Procesa la imagen seleccionada para el avatar generando una vista previa inmediata.
  const handleAvatarFileChange = useCallback((event) => {
    const inputNode = event.target;
    const file = inputNode?.files?.[0] ?? null;

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      inputNode.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        return;
      }

      handleOpenProfileCropModal("avatar", reader.result, file.name, file);
    };
    reader.readAsDataURL(file);
    // Reseteamos el input para permitir volver a elegir el mismo archivo más adelante.
    inputNode.value = "";
  }, [handleOpenProfileCropModal]);

  // Procesa la imagen seleccionada para el banner y sincroniza la previsualización.
  const handleCoverFileChange = useCallback((event) => {
    const inputNode = event.target;
    const file = inputNode?.files?.[0] ?? null;

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      inputNode.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        return;
      }

      handleOpenProfileCropModal("cover", reader.result, file.name, file);
    };
    reader.readAsDataURL(file);
    // Reseteamos el input para permitir volver a elegir el mismo archivo más adelante.
    inputNode.value = "";
  }, [handleOpenProfileCropModal]);

  const handleCloseProfileCropModal = useCallback(() => {
    setProfileCropModal(null);
  }, []);

  const handleConfirmProfileCrop = useCallback(
    (nextCrop) => {
      if (!profileCropModal?.type || !nextCrop) {
        return;
      }

      setEditableProfile((currentProfile) => ({
        ...currentProfile,
        avatarPreview:
          profileCropModal.type === "avatar"
            ? profileCropModal.previewUrl
            : currentProfile.avatarPreview,
        avatarFile:
          profileCropModal.type === "avatar" ? profileCropModal.file : currentProfile.avatarFile,
        avatarCrop:
          profileCropModal.type === "avatar" ? { ...nextCrop } : currentProfile.avatarCrop,
        coverPreview:
          profileCropModal.type === "cover"
            ? profileCropModal.previewUrl
            : currentProfile.coverPreview,
        coverFile:
          profileCropModal.type === "cover" ? profileCropModal.file : currentProfile.coverFile,
        coverCrop:
          profileCropModal.type === "cover" ? { ...nextCrop } : currentProfile.coverCrop,
      }));
      setProfileCropModal(null);
    },
    [profileCropModal]
  );

  // Cuando el perfil base cambia y el modal está cerrado sincronizamos la
  // instantánea editable para evitar datos obsoletos.
  useEffect(() => {
    if (!isEditModalOpen) {
      setEditableProfile(buildEditableProfileSnapshot(profile));
    }
  }, [profile, isEditModalOpen]);

  // Asegura que al abrir el modal siempre se precarguen las imágenes actuales
  // del perfil aunque la instantánea editable todavía no tenga previsualización.
  useEffect(() => {
    if (!isEditModalOpen) {
      return;
    }

    setEditableProfile((currentProfile) => ({
      ...currentProfile,
      coverPreview: currentProfile.coverPreview ?? profile?.coverImage ?? null,
      avatarPreview: currentProfile.avatarPreview ?? profile?.avatarUrl ?? null,
    }));
  }, [isEditModalOpen, profile]);

  // Memoriza la última preferencia de avisos mientras se sigue al perfil para
  // poder restaurarla al volver a activar el seguimiento.
  useEffect(() => {
    if (isFollowing) {
      notificationsPreferenceRef.current = notificationsEnabled;
    }
  }, [isFollowing, notificationsEnabled, notificationsPreferenceRef]);

  // Sincroniza la preferencia base cuando navegamos a otro perfil.
  useEffect(() => {
    notificationsPreferenceRef.current = profileNotificationsEnabled;
  }, [profileNotificationsEnabled]);

  // Evita estados obsoletos al abrir otro perfil restableciendo los valores
  // iniciales provenientes de la ficha seleccionada.
  useEffect(() => {
    setIsFollowing(profileInitialFollowing);
  }, [profileInitialFollowing]);

  // Mantiene sincronizada la preferencia de avisos con la ficha abierta.
  useEffect(() => {
    setNotificationsEnabled(profileNotificationsEnabled);
  }, [profileNotificationsEnabled]);

  // Focaliza automáticamente el input de la cobertura en edición y limpia el
  // estado si la etiqueta desaparece (por ejemplo, al cancelarla).
  useEffect(() => {
    if (editingTagIndex != null) {
      coverTagInputRef.current?.focus();
    }
  }, [editingTagIndex]);

  useEffect(() => {
    const totalTags = editableProfile.tags?.length ?? 0;
    if (editingTagIndex != null && editingTagIndex >= totalTags) {
      setEditingTagIndex(null);
      setTagDraft("");
      setTagInitialValue("");
    }
  }, [editableProfile.tags, editingTagIndex]);

  // Permite cerrar el cuadro de confirmación con Escape para mantener la
  // accesibilidad del flujo de teclado.
  useEffect(() => {
    if (!isUnfollowConfirmOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsUnfollowConfirmOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isUnfollowConfirmOpen]);

  useEffect(() => {
    if (didRestoreScrollRef.current) {
      return;
    }

    const nextScrollTop = Number.isFinite(initialScrollTop) ? initialScrollTop : 0;
    pendingScrollTopRef.current = nextScrollTop;
  }, [initialScrollTop]);

  // Guarda la posición actual para que la app pueda restaurarla al volver desde
  // otra sección o desde un perfil distinto.
  const rememberProfileState = useCallback(
    (overrides = {}) => {
      const node = scrollContainerRef.current;
      const snapshot = {
        scrollTop: node?.scrollTop ?? latestScrollTopRef.current ?? 0,
        selectedPostId,
        selectedOpinionId,
        activeTab,
        ...overrides,
      };

      latestScrollTopRef.current = snapshot.scrollTop;
      pendingScrollTopRef.current = snapshot.scrollTop;
      onRememberState?.(snapshot);
      return snapshot;
    },
    [activeTab, onRememberState, selectedOpinionId, selectedPostId]
  );

  // Al desmontar la vista notificamos a la aplicación el último estado visible.
  useEffect(() => {
    return () => {
      if (didRememberRef.current) {
        return;
      }

      rememberProfileState();
    };
  }, [rememberProfileState]);

  useEffect(() => {
    if (didHydrateSelectedPostRef.current) {
      return;
    }

    if (initialSelectedPostId == null) {
      return;
    }

    setSelectedPostId((current) =>
      current == null ? initialSelectedPostId : current
    );
    didHydrateSelectedPostRef.current = true;
  }, [initialSelectedPostId]);

  useEffect(() => {
    if (didHydrateSelectedOpinionRef.current) {
      return;
    }

    if (initialSelectedOpinionId == null) {
      return;
    }

    setSelectedOpinionId((current) =>
      current == null ? initialSelectedOpinionId : current
    );
    didHydrateSelectedOpinionRef.current = true;
  }, [initialSelectedOpinionId]);

  useEffect(() => {
    if (activeTab !== "posts" && selectedPostId != null) {
      setSelectedPostId(null);
      setDetailConversationMode("comentarios");
    }
  }, [activeTab, selectedPostId]);

  useEffect(() => {
    if (activeTab !== "opiniones" && selectedOpinionId != null) {
      setSelectedOpinionId(null);
    }
  }, [activeTab, selectedOpinionId]);

  // Seguimos el desplazamiento interno para mantener el valor actualizado.
  useEffect(() => {
    if (isDetailOpen) {
      return undefined;
    }

    const node = scrollContainerRef.current;
    if (!node) {
      return undefined;
    }

    const handleScroll = () => {
      const currentScrollTop = node.scrollTop;
      latestScrollTopRef.current = currentScrollTop;
      pendingScrollTopRef.current = currentScrollTop;
    };

    node.addEventListener("scroll", handleScroll, { passive: true });
    const currentScrollTop = node.scrollTop ?? latestScrollTopRef.current ?? 0;
    latestScrollTopRef.current = currentScrollTop;
    pendingScrollTopRef.current = currentScrollTop;

    return () => {
      node.removeEventListener("scroll", handleScroll);
    };
  }, [isDetailOpen]);

  // Restauramos la posición almacenada cada vez que el identificador cambia o
  // la vista vuelve a ser visible.
  useLayoutEffect(() => {
    if (isDetailOpen) {
      didRestoreScrollRef.current = false;
      return undefined;
    }

    const node = scrollContainerRef.current;
    if (!node) {
      return undefined;
    }

    if (didRestoreScrollRef.current) {
      return undefined;
    }

    const targetScrollTop = pendingScrollTopRef.current ?? 0;
    const currentScrollTop = node.scrollTop ?? 0;

    if (Math.abs(currentScrollTop - targetScrollTop) <= 1) {
      latestScrollTopRef.current = currentScrollTop;
      didRestoreScrollRef.current = true;
      return undefined;
    }

    const previousBehavior = node.style.scrollBehavior;
    node.style.scrollBehavior = "auto";
    node.scrollTop = targetScrollTop;
    node.style.scrollBehavior = previousBehavior;
    latestScrollTopRef.current = node.scrollTop ?? targetScrollTop;
    didRestoreScrollRef.current = true;

    return undefined;
  }, [normalizedHandle, isDetailOpen]);

  const handleProfileOpen = useCallback(
    (profileData) => {
      if (typeof onOpenProfile !== "function" || !profileData) {
        return;
      }

      const snapshot = rememberProfileState();
      didRememberRef.current = true;
      onOpenProfile(profileData, {
        originView: `profile:${normalizedHandle}`,
        stateSnapshot: snapshot,
        originSection: "Perfil",
        // Enviamos el manejador original para que la app pueda restaurar este
        // mismo perfil cuando se cierre la navegación del perfil relacionado.
        originProfileHandle: normalizedHandle,
      });
    },
    [onOpenProfile, rememberProfileState, normalizedHandle]
  );

  // Replica la navegación lateral respetando la restauración del estado actual y
  // permitiendo saltar directamente al perfil autenticado desde esta vista.
  const handleNavigate = useCallback(
    (label) => {
      if (label === "Perfil") {
        const currentProfileData = getProfileByHandle(CURRENT_PROFILE_HANDLE, profile);
        handleProfileOpen({
          handle: CURRENT_PROFILE_HANDLE,
          displayName: currentProfileData?.displayName ?? "Agencia Global",
          initials: currentProfileData?.initials ?? "AG",
          avatarUrl: currentProfileData?.avatarUrl ?? null,
        });
        return;
      }

      rememberProfileState();
      didRememberRef.current = true;
      onNavigateSection?.(label);
    },
    [handleProfileOpen, rememberProfileState, onNavigateSection, profile]
  );

  // Facilita reutilizar el botón global de publicación dentro del sidebar
  // disparando el mismo callback que el resto de vistas.
  const handleAddNews = useCallback(() => {
    const snapshot = rememberProfileState();
    didRememberRef.current = true;
    onRequestAddNews?.({
      originView: `profile:${normalizedHandle}`,
      originSection: "Perfil",
      stateSnapshot: snapshot,
      originProfileHandle: normalizedHandle,
      originProfileFallback: profile ?? fallbackProfile ?? null,
    });
  }, [
    fallbackProfile,
    normalizedHandle,
    onRequestAddNews,
    profile,
    rememberProfileState,
  ]);

  // Enlaza el buscador del aside con la navegación global de resultados.
  const handleAsideSearchSubmit = useCallback(
    (query) => {
      const snapshot = rememberProfileState();
      didRememberRef.current = true;
      onSubmitGlobalSearch?.(query, {
        originView: `profile:${normalizedHandle}`,
        originSection: "Perfil",
        stateSnapshot: snapshot,
        originProfileHandle: normalizedHandle,
        originProfileFallback: profile ?? fallbackProfile ?? null,
      });
    },
    [
      onSubmitGlobalSearch,
      rememberProfileState,
      normalizedHandle,
      profile,
      fallbackProfile,
    ]
  );

  const handleHeaderSearch = useCallback(() => {
    const profileHandle = profile?.handle ?? normalizedHandle;
    if (!profileHandle) {
      return;
    }

    const snapshot = rememberProfileState();
    didRememberRef.current = true;
    onPrefillExploreSearch?.(`\\from: ${profileHandle}`, {
      originView: `profile:${normalizedHandle}`,
      originSection: "Perfil",
      stateSnapshot: snapshot,
      originProfileHandle: normalizedHandle,
      originProfileFallback: profile ?? fallbackProfile ?? null,
    });
  }, [
    fallbackProfile,
    normalizedHandle,
    onPrefillExploreSearch,
    profile,
    rememberProfileState,
  ]);

  // Botón de regreso que devuelve a la sección origen restaurando la posición.
  const handleBackClick = useCallback(() => {
    rememberProfileState();
    didRememberRef.current = true;
    onCloseProfile?.();
  }, [rememberProfileState, onCloseProfile]);

  // Abre el panel de detalle reutilizando la experiencia compartida de publicaciones.
  const handleSelectPost = useCallback(
    (post) => {
      if (!post) {
        return;
      }

      const node = scrollContainerRef.current;
      const currentScroll = node?.scrollTop ?? latestScrollTopRef.current ?? 0;
      rememberProfileState({ scrollTop: currentScroll });
      setSelectedPostId(post.id ?? null);
      setDetailConversationMode("comentarios");
    },
    [rememberProfileState]
  );

  const handleSelectOpinion = useCallback(
    (opinion) => {
      if (!opinion) {
        return;
      }

      const node = scrollContainerRef.current;
      const currentScroll = node?.scrollTop ?? latestScrollTopRef.current ?? 0;
      rememberProfileState({ scrollTop: currentScroll, selectedOpinionId: opinion.id ?? null });
      setSelectedOpinionId(opinion.id ?? null);
    },
    [rememberProfileState]
  );

  const handleOpenDiscussionShortcut = useCallback(
    (post) => {
      if (!post) {
        return;
      }

      const node = scrollContainerRef.current;
      const currentScroll = node?.scrollTop ?? latestScrollTopRef.current ?? 0;
      rememberProfileState({ scrollTop: currentScroll });
      setSelectedPostId(post.id ?? null);
      setDetailConversationMode("discursion");
    },
    [rememberProfileState]
  );

  const handleEditPost = useCallback(
    (post) => {
      if (!post) {
        return;
      }

      const node = scrollContainerRef.current;
      const currentScroll = node?.scrollTop ?? latestScrollTopRef.current ?? 0;
      const snapshot = rememberProfileState({ scrollTop: currentScroll });
      didRememberRef.current = true;
      onRequestAddNews?.({
        originView: `profile:${normalizedHandle}`,
        originSection: "Perfil",
        stateSnapshot: snapshot,
        originProfileHandle: normalizedHandle,
        originProfileFallback: profile ?? fallbackProfile ?? null,
        presetPost: post,
      });
    },
    [
      fallbackProfile,
      normalizedHandle,
      onRequestAddNews,
      profile,
      rememberProfileState,
    ]
  );

  const savedListIds = useMemo(
    () => new Set(savedLists.map((list) => list.id)),
    [savedLists]
  );

  const forumMembershipCount = useMemo(() => {
    // 1) Preferimos el campo "oficial" del perfil (aunque hoy sea dummy)
    //    para que el UI sea consistente y no dependa de recalcular relaciones.
    if (typeof profile?.stats?.forumMemberships === "number") {
      return profile.stats.forumMemberships;
    }

    // 2) Fallback: derivamos el número desde el dataset de foros.
    if (!profile?.handle) return 0;
    return getForosByMemberHandle(profile.handle).length;
  }, [profile?.handle, profile?.stats?.forumMemberships]);

  const profileLists = useMemo(() => {
    if (isOwnProfile) {
      return savedLists.filter((list) => list.createdBy?.isCurrentUser);
    }

    if (!normalizedProfileHandle) {
      return [];
    }

    return LISTS_OVERVIEW.filter(
      (list) =>
        list.visibility === "public" &&
        list.createdBy?.handle?.toLowerCase() === normalizedProfileHandle
    );
  }, [isOwnProfile, normalizedProfileHandle, savedLists]);

  const profileOpinions = useMemo(() => {
    if (!normalizedProfileHandle) {
      return [];
    }

    return getOpinionsByProfileHandle(normalizedProfileHandle);
  }, [normalizedProfileHandle]);

  // Cierra el panel de detalle y devuelve la vista al timeline original. El
  // reposicionamiento del scroll se delega en los efectos que vigilan el estado
  // recordado para evitar saltos mientras el detalle está montado.
  const handleClosePostDetail = useCallback(() => {
    setSelectedPostId(null);
    setDetailConversationMode("comentarios");
  }, []);

  const handleCloseOpinionDetail = useCallback(() => {
    setSelectedOpinionId(null);
    rememberProfileState({ selectedOpinionId: null });
  }, [rememberProfileState]);

  const handleTabChange = useCallback(
    (tabId) => {
      if (tabId === activeTab) {
        return;
      }
      setSelectedPostId(null);
      setSelectedOpinionId(null);
      setDetailConversationMode("comentarios");
      setActiveTab(tabId);
      rememberProfileState({
        activeTab: tabId,
        selectedPostId: null,
        selectedOpinionId: null,
      });
    },
    [activeTab, rememberProfileState]
  );

  const handleToggleSaveList = useCallback(
    (event, list) => {
      event?.stopPropagation();
      if (!list?.id) {
        return;
      }

      if (savedListIds.has(list.id)) {
        removeList(list.id);
        showFeedback({
          message: `Lista "${list.name}" quitada de guardadas`,
        });
        return;
      }

      saveList(list);
      showFeedback({
        message: `Lista "${list.name}" guardada`,
      });
    },
    [removeList, saveList, savedListIds, showFeedback]
  );

  const renderListPreview = (list) => {
    const previewPost = list.posts?.[0] ?? null;
    const previewText = previewPost?.text ?? "";
    const previewLineClamp = Math.min(
      14,
      Math.max(3, Math.ceil(previewText.length / 70))
    );
    const canShowMediaPreview = Boolean(
      (previewPost?.media || previewPost?.video || previewPost?.links?.length) &&
        previewText.length < 650
    );
    const postCountLabel = `${list.posts?.length ?? 0} noticias`;
    const isSaved = savedListIds.has(list.id);

    return (
      <article key={list.id} className={styles.listEntry}>
        <button
          type="button"
          className={styles.listEntryButton}
          aria-label={`Abrir la lista ${list.name}`}
        >
          <div className={styles.listEntryContent}>
            <div className={styles.listHeader}>
              <div className={styles.listInfo}>
                <h3 className={styles.listTitle}>{list.name}</h3>
                <p className={styles.listMeta}>{postCountLabel}</p>
              </div>
              {!isOwnProfile ? (
                <div className={styles.listHeaderActions}>
                  <button
                    type="button"
                    className={styles.listEntryMenuButton}
                    aria-label={isSaved ? "Quitar lista de guardadas" : "Guardar lista"}
                    onClick={(event) => handleToggleSaveList(event, list)}
                  >
                    <i
                      className={`${
                        isSaved ? "fa-solid" : "fa-regular"
                      } fa-bookmark`}
                    ></i>
                  </button>
                </div>
              ) : null}
            </div>
            <div className={styles.previewFrame}>
              {previewPost ? (
                <>
                  <div className={styles.previewHeadline}>
                    <span className={styles.previewSource}>{previewPost.displayName}</span>
                    <span className={styles.previewHandle}>{previewPost.handle}</span>
                  </div>
                  <p
                    className={styles.previewExcerpt}
                    style={{
                      WebkitLineClamp: previewLineClamp,
                    }}
                  >
                    {previewPost.text}
                  </p>
                  {canShowMediaPreview && (
                    <div className={styles.previewMedia} aria-hidden>
                      {previewPost.media && (
                        <div
                          className={styles.previewImage}
                          style={{ backgroundImage: `url(${previewPost.media})` }}
                        />
                      )}
                      {previewPost.video && (
                        <div className={styles.previewVideoPlaceholder}>
                          <i className="fa-solid fa-video"></i>
                          <span>Video</span>
                        </div>
                      )}
                      {Array.isArray(previewPost.links) && previewPost.links.length > 0 && (
                        <div className={styles.previewLinks}>
                          {previewPost.links.slice(0, 2).map((link) => {
                            const label = getLinkLabel(link);
                            return label ? (
                              <span key={label} className={styles.previewLinkItem}>
                                {label}
                              </span>
                            ) : null;
                          })}
                        </div>
                      )}
                    </div>
                  )}
                  <span className={styles.previewHint}>Abrir lista completa</span>
                </>
              ) : (
                <span className={styles.previewEmpty}>Aún no hay publicaciones guardadas</span>
              )}
            </div>
          </div>
        </button>
      </article>
    );
  };

  const timelineEntries = useMemo(
    () => profile?.timeline ?? [],
    [profile?.timeline]
  );
  // Resolvemos la publicación abierta comparando contra toda la cronología disponible.
  const selectedPost = useMemo(() => {
    if (selectedPostId == null) {
      return null;
    }

    return timelineEntries.find((entry) => entry.id === selectedPostId) ?? null;
  }, [timelineEntries, selectedPostId]);

  const selectedOpinion = useMemo(() => {
    if (!selectedOpinionId) {
      return null;
    }

    return profileOpinions.find((entry) => entry.id === selectedOpinionId) ?? null;
  }, [profileOpinions, selectedOpinionId]);

  // Si se elimina una publicación del timeline mientras está abierta, cerramos el panel.
  useEffect(() => {
    if (!selectedPostId) {
      return;
    }

    const stillExists = timelineEntries.some((entry) => entry.id === selectedPostId);
    if (!stillExists) {
      setSelectedPostId(null);
    }
  }, [timelineEntries, selectedPostId]);

  useEffect(() => {
    if (!selectedOpinionId) {
      return;
    }

    const stillExists = profileOpinions.some((entry) => entry.id === selectedOpinionId);
    if (!stillExists) {
      setSelectedOpinionId(null);
    }
  }, [profileOpinions, selectedOpinionId]);

  // Etiquetas temáticas asociadas al perfil. Se utilizan para conectar Siguiendo
  // con la ficha detallada sin perder consistencia narrativa.
  const profileTags = Array.isArray(profile?.tags) ? profile.tags : [];
  const hasProfileTags = profileTags.length > 0;

  if (!profile) {
    return (
      <div className={`${layoutStyles.page} ${styles.profilePage}`.trim()}>
        <div className={`${layoutStyles.layout} ${styles.profileLayout}`.trim()}>
          <NavigationSidebar
            className={layoutStyles.sidebarRail}
            activeSection={activeSection}
            // Se marca como activo únicamente cuando se consulta el perfil propio.
            isProfileNavActive={isProfileNavActive}
            onNavigate={handleNavigate}
            onAddNews={handleAddNews}
            onLogout={onLogout}
          />
          <div
            ref={scrollContainerRef}
            className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
          >
            <div className={threeColumnStyles.threeColumnMain}>
              <section className={styles.profileFeed} aria-label="Perfil no disponible">
                <div className={styles.scrollArea}>
                  <div className={styles.emptyMessage}>
                    No se pudo localizar el perfil solicitado.
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className={`${layoutStyles.page} ${styles.profilePage}`.trim()}>
      <div className={`${layoutStyles.layout} ${styles.profileLayout}`.trim()}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
          activeSection={activeSection}
          // Se marca como activo únicamente cuando se consulta el perfil propio.
          isProfileNavActive={isProfileNavActive}
          onNavigate={handleNavigate}
          onAddNews={handleAddNews}
          onLogout={onLogout}
        />

        <div
          ref={scrollContainerRef}
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
            {/*
             * El feed del perfil reutiliza la bandeja central sin bordes redondeados
             * y deja que el layout principal gestione el desplazamiento para evitar
             * barras anidadas.
             */}
            <section className={styles.profileFeed} aria-label={`Perfil de ${profile.displayName}`}>
              {/*
               * Cuando se abre una publicación sustituimos todo el panel por el
               * detalle para replicar la experiencia existente en Inicio y otras
               * vistas, manteniendo la consistencia en la lectura de comentarios.
               */}
              {selectedPost && activeTab === "posts" ? (
                <PostDetailPanel
                  className={styles.timelineDetail}
                  post={selectedPost}
                  onBack={handleClosePostDetail}
                  backButtonAriaLabel="Volver al perfil"
                  onEditPost={handleEditPost}
                  onOpenProfile={handleProfileOpen}
                  visibilityRootRef={scrollContainerRef}
                  initialConversationMode={detailConversationMode}
                  autoFocusComposer={detailConversationMode === "discursion"}
                />
              ) : selectedOpinion && activeTab === "opiniones" ? (
                <OpinionDetailPanel
                  opinion={selectedOpinion}
                  onBack={handleCloseOpinionDetail}
                  onOpenProfile={handleProfileOpen}
                  visibilityRootRef={scrollContainerRef}
                />
              ) : (
                <div className={styles.scrollArea}>
                  <header className={styles.profileHeaderBar}>
                    {showProfileBackButton && (
                      <IconButton
                        className={styles.backButton}
                        icon="fa-solid fa-arrow-left"
                        label="Volver a la vista anterior"
                        onClick={handleBackClick}
                      />
                    )}
                    <div className={styles.headerMeta}>
                      <span className={styles.headerTitle}>{profile.displayName}</span>
                      <span className={styles.headerHandle}>{profile.handle}</span>
                    </div>

                    <IconButton
                      className={styles.headerSearchButton}
                      icon="fa-solid fa-magnifying-glass"
                      label="Buscar en el perfil"
                      onClick={handleHeaderSearch}
                    />
                  </header>

                  <header className={styles.profileHero}>
                    <div className={styles.coverWrapper}>
                      <button
                        type="button"
                        className={styles.coverPreviewButton}
                        onClick={() => handleOpenProfileMediaViewer("cover")}
                        aria-label="Ver banner en grande"
                      >
                        <img
                          className={styles.coverImage}
                          src={profile.coverImage}
                          alt={profile.coverAlt ?? "Imagen de cabecera del perfil"}
                          style={buildCropImageStyle(profile.coverCrop)}
                          loading="lazy"
                        />
                      </button>
                    </div>

                    <div className={styles.profileSummary}>
                      <div className={styles.summaryHeader}>
                        <div className={styles.avatarContainer}>
                          {profile.avatarUrl ? (
                            <button
                              type="button"
                              className={styles.avatarPreviewButton}
                              onClick={() => handleOpenProfileMediaViewer("avatar")}
                              aria-label={`Ver avatar de ${profile.displayName}`}
                            >
                              <img
                                className={styles.avatarImage}
                                src={profile.avatarUrl}
                                alt={`Avatar de ${profile.displayName}`}
                                style={buildCropImageStyle(profile.avatarCrop)}
                                loading="lazy"
                              />
                            </button>
                          ) : (
                            <div
                              className={styles.avatarInitials}
                              style={{ "--profile-accent": profile.avatarColor ?? undefined }}
                              aria-hidden="true"
                            >
                              {profile.initials}
                            </div>
                          )}
                        </div>
                        <div className={styles.summaryActions}>
                          {isProfileNavActive ? (
                            <button
                              type="button"
                              className={styles.editProfileButton}
                              onClick={handleOpenEditModal}
                            >
                              <i className="fa-solid fa-pen" aria-hidden="true"></i> Editar perfil
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                className={styles.iconButton}
                                aria-label="Activar notificaciones del perfil"
                                title="Notificar nuevas publicaciones"
                                onClick={handleToggleNotifications}
                                data-active={notificationsEnabled}
                              >
                                <i
                                  className={`fa-solid ${
                                    notificationsEnabled ? "fa-bell" : "fa-bell-slash"
                                  }`}
                                  aria-hidden="true"
                                ></i>
                              </button>

                              <button
                                type="button"
                                className={styles.followButton}
                                onClick={handleToggleFollow}
                                data-following={isFollowing}
                                aria-label={
                                  isFollowing
                                    ? `Dejar de seguir a ${profileDisplayName}`
                                    : `Seguir a ${profileDisplayName}`
                                }
                              >
                                {/* Etiqueta dinámica que muestra "Siguiendo" por defecto y "Dejar de seguir" al interactuar. */}
                                <span
                                  className={styles.followButtonLabelDefault}
                                  aria-hidden="true"
                                >
                                  {isFollowing ? "Siguiendo" : "Seguir"}
                                </span>
                                {isFollowing ? (
                                  <span
                                    className={styles.followButtonLabelHover}
                                    aria-hidden="true"
                                  >
                                    Dejar de seguir
                                  </span>
                                ) : null}
                                <span className={avatarIndicatorStyles.visuallyHidden}>
                                  {isFollowing
                                    ? `Dejar de seguir a ${profileDisplayName}`
                                    : `Seguir a ${profileDisplayName}`}
                                </span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      <div className={styles.summaryInfo}>
                        <div className={styles.profileLocationRow}>
                          <div className={styles.displayRow}>
                            <h1 className={styles.profileName}>{profile.displayName}</h1>
                            {profile.isVerified ? (
                              <i
                                className={`fa-solid fa-circle-check ${styles.verifiedIcon}`.trim()}
                                aria-label="Cuenta verificada"
                              ></i>
                            ) : null}
                          </div>
                        <span className={styles.profileHandle}>{profile.handle}</span>
                        </div>
                        <div className={styles.profilePronouns}>
                          <p className={styles.profileBio}>{profile.bio}</p>
                          <ul className={styles.metaList}>
                            <li className={styles.metaItem}>
                              <i className="fa-solid fa-location-dot" aria-hidden="true"></i>
                              <span>{profile.location}</span>
                            </li>
                            {profile.website ? (
                              <li className={styles.metaItem}>
                                <i className="fa-solid fa-link" aria-hidden="true"></i>
                                <a
                                  className={styles.metaLink}
                                  href={`https://${profile.website.replace(/^https?:\/\//i, "")}`}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  {profile.website}
                                </a>
                              </li>
                            ) : null}
                            {profile.email ? (
                              <li className={styles.metaItem}>
                                <i className="fa-regular fa-envelope" aria-hidden="true"></i>
                                <a className={styles.metaLink} href={`mailto:${profile.email}`}>
                                  {profile.email}
                                </a>
                              </li>
                            ) : null}
                            <li className={styles.metaItem}>
                              <i className="fa-regular fa-calendar" aria-hidden="true"></i>
                              <span>{profile.joined}</span>
                            </li>
                          </ul>
                        </div>
                        <div className={styles.statRow}>
                          <button type="button" className={styles.statButton}>
                            <strong>{formatNumber(profile.stats?.posts ?? 0)}</strong>
                            <span>Publicaciones</span>
                          </button>
                          <button type="button" className={styles.statButton}>
                            <strong>{formatNumber(profile.stats?.following ?? 0)}</strong>
                            <span>Siguiendo</span>
                          </button>
                          <button type="button" className={styles.statButton}>
                            <strong>{formatNumber(profile.stats?.followers ?? 0)}</strong>
                            <span>{profile.stats?.followers === 1 ? "Seguidor" : "Seguidores"}</span>
                          </button>
                          <button type="button" className={styles.statButton}>
                            <strong>{formatNumber(profile.stats?.forumMemberships ?? 0)}</strong>
                             <span>{
                              profile.stats?.forumMemberships ? "en 1 foro" : `en ${forumMembershipCount} foros`}</span>
                          </button>

                             
                        </div>

                        <div className={styles.reputationSection}>
                          <button
                            type="button"
                            className={styles.reputationButton}
                            onClick={handleOpenReputationDialog}
                            aria-haspopup="dialog"
                          >
                            <span className={styles.reputationLabel}>Reputación</span>
                            <div className={styles.reputationRow}>
                              <div
                                className={styles.reputationBarShell}
                                style={{ "--reputation-progress": reputationPercent ,
                                      "--reputation-frac": reputationFrac,

                                }}
                              >
                                <input
                                  type="range"
                                  min="0"
                                  max="120"
                                  value={reputationValue}
                                  readOnly
                                  aria-label="Nivel de reputación"
                                  aria-readonly="true"
                                  className={styles.reputationBar}
                                />
                              </div>
                              <span className={styles.reputationValue}>{reputationValue}</span>
                            </div>
                          </button>
                        </div>

                        {hasProfileTags ? (
                          <div className={styles.tagSection}>
                            <span className={styles.tagSectionLabel}>Coberturas destacadas</span>
                            <ul className={tagChipStyles.chipList}>
                              {profileTags.map((tag) => (
                                <li
                                  key={`${profile.id}-${tag}`}
                                  className={tagChipStyles.chipListItem}
                                >
                                  {/*
                                   * Reutilizamos TagChip en modo estático para que las coberturas
                                   * compartan el mismo estilo base que el editor de Home sin
                                   * permitir interacciones.
                                   */}
                                  <TagChip label={tag} variant="static" />
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </header>
                  <TabsNav
                    ariaLabel="Secciones del perfil"
                    variant="menu-panel"
                    tabs={[
                      {
                        id: "posts",
                        label: "Noticias",
                        ariaControls: "profile-panel-posts",
                      },
                      {
                        id: "opiniones",
                        label: "Opiniones",
                        ariaControls: "profile-panel-opiniones",
                      },
                      {
                        id: "listas",
                        label: "Listas",
                        ariaControls: "profile-panel-listas",
                      },
                    ]}
                    activeTab={activeTab}
                    onTabChange={(tabId) => handleTabChange(tabId)}
                  />
                  <div className={styles.timelineSection}>
                    {activeTab === "posts" ? (
                      <section
                        id="profile-panel-posts"
                        role="tabpanel"
                        tabIndex={0}
                        aria-label="Publicaciones del perfil"
                      >
                        {timelineEntries.length > 0 ? (
                          timelineEntries.map((entry) => (
                            <Post
                              key={entry.id}
                              post={entry}
                              onSelect={handleSelectPost}
                              onOpenDiscussion={handleOpenDiscussionShortcut}
                              onEditPost={handleEditPost}
                              onOpenProfile={handleProfileOpen}
                            />
                          ))
                        ) : (
                          <div className={styles.emptyMessage}>
                            Aún no hay actividad pública para mostrar.
                          </div>
                        )}
                      </section>
                    ) : activeTab === "opiniones" ? (
                      <section
                        id="profile-panel-opiniones"
                        role="tabpanel"
                        tabIndex={0}
                        aria-label="Opiniones del perfil"
                      >
                        {profileOpinions.length > 0 ? (
                          <OpinionList
                            opinions={profileOpinions}
                            onSelect={handleSelectOpinion}
                            onOpenProfile={handleProfileOpen}
                          />
                        ) : (
                          <div className={styles.emptyMessage}>
                            Aún no hay actividad pública para mostrar.
                          </div>
                        )}
                      </section>
                    ) : (
                      <section
                        id="profile-panel-listas"
                        role="tabpanel"
                        tabIndex={0}
                        aria-label="Listas del perfil"
                      >
                        {profileLists.length > 0 ? (
                          <div className={styles.profileListsOverview}>
                            <div className={styles.profileListsGrid}>
                              {profileLists.map((list) => renderListPreview(list))}
                            </div>
                          </div>
                        ) : (
                          <div className={styles.emptyMessage}>
                            Aún no hay listas públicas para mostrar.
                          </div>
                        )}
                      </section>
                    )}
                  </div>
                </div>
              )}
            </section>
          </div>

          <aside
            ref={asideRef}
            className={`${threeColumnStyles.threeColumnAside} ${styles.profileAside}`.trim()}
            aria-label="Contexto del perfil"
          >
            <div
              className={threeColumnStyles.threeColumnAsideInner}
              data-aside-inner
            >
              <AsideSearch
                className={styles.asideSearch}
                onSubmit={handleAsideSearchSubmit}
              />
              {/* Panel lateral que lista los reconocimientos destacados del perfil. */}
              {profile.highlights?.length ? (
                <section className={styles.recommendationCard}>
                  <h2 className={styles.cardTitle}>Reconocimientos</h2>
                  <ul className={styles.highlightList}>
                    {profile.highlights.map((item, index) => (
                      <li
                        key={`${profile.id}-highlight-${index}`}
                        className={styles.highlightListItem}
                      >
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : (
                <section className={styles.recommendationCard}>
                  <h2 className={styles.cardTitle}>Reconocimientos</h2>
                  <p className={styles.emptyAsideMessage}>
                    Este perfil aún no ha compartido logros destacados.
                  </p>
                </section>
              )}

              {profile.recommendedProfiles?.length ? (
                <section className={styles.recommendationCard}>
                  <h2 className={styles.cardTitle}>Perfiles relacionados</h2>
                  <ul className={styles.recommendedList}>
                    {profile.recommendedProfiles.map((recommended) => (
                      <li key={recommended.id} className={styles.recommendedItem}>
                        <button
                          type="button"
                          className={styles.recommendedAvatarButton}
                          onClick={() => {
                            const resolvedProfile = getProfileByHandle(
                              recommended.handle,
                              recommended
                            );
                            handleProfileOpen(resolvedProfile ?? recommended);
                          }}
                          aria-label={`Abrir perfil de ${recommended.displayName}`}
                        >
                          <span className={styles.recommendedAvatar} aria-hidden="true">
                            {recommended.initials}
                          </span>
                        </button>
                        <div className={styles.recommendedMeta}>
                          <span className={styles.recommendedName}>{recommended.displayName}</span>
                          <span className={styles.recommendedHandle}>{recommended.handle}</span>
                          {recommended.description ? (
                            <p className={styles.recommendedDescription}>{recommended.description}</p>
                          ) : null}
                        </div>
                        <button type="button" className={styles.recommendedAction}>
                          Seguir
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : (
                <section className={styles.recommendationCard}>
                  <h2 className={styles.cardTitle}>Perfiles relacionados</h2>
                  <p className={styles.emptyAsideMessage}>
                    Todavía no hay sugerencias relacionadas con esta cuenta.
                  </p>
                </section>
              )}
            </div>
          </aside>
          {isEditModalOpen && (
            <div className={modalStyles.modalBackdrop}>
              <div
                className={modalStyles.modalContent}
                role="dialog"
                aria-modal="true"
                aria-labelledby="edit-profile-title"
              >
                {/* Cabecera con jerarquía consistente con el resto de modales: título a la izquierda y cierre a la derecha. */}
                <header className={modalStyles.modalHeader}>
                  <h2 id="edit-profile-title">Editar perfil</h2>
                  <IconButton
                    className={modalStyles.modalCloseButton}
                    icon="fa-solid fa-xmark"
                    label="Cerrar editor"
                    onClick={handleRequestCloseEditModal}
                  />
                </header>

                <div className={modalStyles.modalBody}>
                  {/*
                   * Editor de medios situado al inicio para replicar la jerarquía de Twitter/X
                   * donde la personalización del banner y el avatar es la primera acción visible.
                   */}
                  <section
                    className={styles.mediaEditor}
                    aria-label="Personaliza las imágenes principales de tu perfil"
                  >
                    <div className={styles.mediaPreviewStage}>
                      {/*
                       * Contenedor del banner que reutiliza la estructura del hero principal
                       * para mantener la misma proporción y solapado del avatar.
                       */}
                      <div
                        className={styles.mediaCoverContainer}
                        data-has-image={currentCoverPreview ? "true" : "false"}
                      >
                        <div className={styles.modalCoverWrapper}>
                          {currentCoverPreview ? (
                            <img
                              src={currentCoverPreview}
                              alt="Previsualización del banner"
                              className={styles.modalCoverImage}
                              style={buildCropImageStyle(editableProfile.coverCrop)}
                            />
                          ) : null}
                          <button
                            type="button"
                            className={styles.coverActionButton}
                            onClick={handleRequestCoverFile}
                            aria-label="Cambiar banner"
                          >
                            <span className={styles.coverCameraBadge} aria-hidden="true">
                              <i className="fa-solid fa-camera"></i>
                            </span>
                          </button>
                        </div>
                        <input
                          ref={coverFileInputRef}
                          type="file"
                          accept="image/*"
                          className={styles.hiddenFileInput}
                          onChange={handleCoverFileChange}
                        />
                      </div>

                      {/*
                       * Zona del avatar situada sobre el banner, utilizando el mismo estilo del
                       * perfil público y añadiendo la acción de cámara para sustituir la imagen.
                       */}
                      <div
                        className={styles.avatarEditorWrapper}
                        data-has-image={currentAvatarPreview ? "true" : "false"}
                      >
                        <div
                          className={`${styles.avatarContainer} ${styles.modalAvatarContainer}`.trim()}
                        >
                          {currentAvatarPreview ? (
                            <img
                              src={currentAvatarPreview}
                              alt="Previsualización del avatar"
                              className={styles.avatarImage}
                              style={buildCropImageStyle(editableProfile.avatarCrop)}
                            />
                          ) : (
                            <div className={styles.avatarInitials} aria-hidden="true">
                              <i className="fa-solid fa-camera"></i>
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          className={styles.avatarActionButton}
                          onClick={handleRequestAvatarFile}
                          aria-label="Cambiar avatar"
                        >
                          <span className={styles.avatarCameraBadge} aria-hidden="true">
                            <i className="fa-solid fa-camera"></i>
                          </span>
                        </button>
                        <input
                          ref={avatarFileInputRef}
                          type="file"
                          accept="image/*"
                          className={styles.hiddenFileInput}
                          onChange={handleAvatarFileChange}
                        />
                      </div>
                    </div>
                  </section>

                  {/* Campos de texto que completan la ficha editable del perfil. */}
                  <label
                    className={`${modalStyles.modalField} ${styles.afterMediaEditorField}`.trim()}
                  >
                    <span>Nombre</span>
                    <input
                      type="text"
                      value={editableProfile.displayName}
                      maxLength={LIMITS.profileNameMaxLength}
                      onChange={(e) =>
                        setEditableProfile({ ...editableProfile, displayName: e.target.value })
                      }
                    />
                  </label>

                  <label className={modalStyles.modalField}>
                    <span>Biografía</span>
                    <textarea
                      value={editableProfile.bio}
                      maxLength={LIMITS.profileBioMaxLength}
                      onChange={(e) =>
                        setEditableProfile({ ...editableProfile, bio: e.target.value })
                      }
                    />
                  </label>

                  <label className={modalStyles.modalField}>
                    <span>Ubicación</span>
                    <input
                      type="text"
                      value={editableProfile.location}
                      maxLength={LIMITS.profileLocationMaxLength}
                      onChange={(e) =>
                        setEditableProfile({ ...editableProfile, location: e.target.value })
                      }
                    />
                  </label>

                  <label className={modalStyles.modalField}>
                    <span>Sitio web</span>
                    <input
                      type="text"
                      value={editableProfile.website}
                      onChange={(e) =>
                        setEditableProfile({ ...editableProfile, website: e.target.value })
                      }
                    />
                  </label>

                  <label className={modalStyles.modalField}>
                    <span>Correo</span>
                    <input
                      type="email"
                      value={editableProfile.email}
                      onChange={(e) =>
                        setEditableProfile({ ...editableProfile, email: e.target.value })
                      }
                    />
                  </label>

                  {/* Gestión individual de los reconocimientos con controles específicos. */}
                  <div className={modalStyles.modalField}>
                    <div className={styles.fieldLabelRow}>
                      <span>Reconocimientos</span>
                      <button
                        type="button"
                        className={styles.addHighlightButton}
                        onClick={handleAddHighlight}
                        disabled={!canAddMoreHighlights}
                        aria-disabled={!canAddMoreHighlights || undefined}
                        title={
                          canAddMoreHighlights
                            ? "Añade un nuevo reconocimiento"
                            : `Has alcanzado el máximo de ${LIMITS.profileHighlightsMax} reconocimientos`
                        }
                      >
                        <i className="fa-solid fa-plus" aria-hidden="true"></i> Añadir
                      </button>
                    </div>
                    <ul className={styles.highlightEditorList}>
                      {(editableProfile.highlights ?? []).length === 0 ? (
                        <li className={styles.highlightEditorEmpty}>Añade tu primer reconocimiento.</li>
                      ) : (
                        editableProfile.highlights.map((highlight, index) => (
                          <li key={`editable-highlight-${index}`} className={styles.highlightEditorItem}>
                            <input
                              type="text"
                              value={highlight}
                              onChange={(event) => handleHighlightChange(index, event.target.value)}
                              placeholder="Reconocimiento obtenido"
                              className={styles.highlightEditorInput}
                            />
                            <div className={styles.highlightEditorActions}>
                              <button
                                type="button"
                                className={styles.removeHighlightButton}
                                onClick={() => handleRemoveHighlight(index)}
                                aria-label="Eliminar reconocimiento"
                              >
                                <i className="fa-solid fa-trash" aria-hidden="true"></i>
                              </button>
                            </div>
                          </li>
                        ))
                      )}
                    </ul>
                  </div>

                  {/* Gestión de coberturas destacadas */}
                  <div className={modalStyles.modalField}>
                      <div className={styles.fieldLabelRow}>
                        <span>Coberturas destacadas</span>
                        <button
                          type="button"
                          className={styles.addHighlightButton}
                          onClick={handleAddCoverTag}
                          disabled={!canAddMoreCoverTags}
                          aria-disabled={!canAddMoreCoverTags || undefined}
                          title={
                            canAddMoreCoverTags
                              ? "Añade una cobertura destacada"
                              : "Has alcanzado el máximo de tres coberturas"
                          }
                        >
                          <i className="fa-solid fa-plus" aria-hidden="true"></i> Añadir
                        </button>
                      </div>
                    </div>

                    <div className={styles.coverTagEditor}>
                      {currentCoverTags.length === 0 ? (
                        <p className={styles.highlightEditorEmpty}>
                          Añade tus coberturas más relevantes.
                        </p>
                      ) : (
                        <ul className={tagChipStyles.chipList}>
                          {currentCoverTags.map((tag, index) => {
                            const isEditingTag = editingTagIndex === index;
                            const label = tag?.trim() ?? "";
                            // Cada cobertura utiliza el mismo TagChip reutilizable para conservar las interacciones consistentes.
                            return (
                              <li key={`editable-tag-${index}`} className={tagChipStyles.chipListItem}>
                                <TagChip
                                  label={label || "Cobertura"}
                                  isEditing={isEditingTag}
                                  draftValue={tagDraft}
                                  onDraftChange={setTagDraft}
                                  onConfirm={handleConfirmCoverTag}
                                  onCancel={handleCancelCoverTagEditing}
                                  onRemove={() => handleRemoveCoverTag(index)}
                                  onEditRequest={() => handleStartEditingCoverTag(index)}
                                  placeholder="Cobertura..."
                                  maxLength={LIMITS.tagChipMaxLength}
                                  confirmLabel="Guardar"
                                  cancelLabel="Cancelar"
                                  removeAriaLabel={`Eliminar cobertura ${label || index + 1}`}
                                  chipAriaLabel={`Haz clic para editar la cobertura ${label || index + 1}`}
                                  inputRef={isEditingTag ? coverTagInputRef : undefined}
                                />
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  </div>


                {/*
                 * Pie del modal que replica las acciones primarias/secundarias del resto de ventanas
                 * (Cancelar y Guardar cambios) manteniendo la consistencia visual.
                 */}
                <footer className={modalStyles.modalFooter}>
                  <button
                    type="button"
                    className={modalStyles.modalSaveButton}
                    onClick={handleSaveProfileChanges}
                  >
                    Guardar cambios
                  </button>
                </footer>

              </div>
            </div>
          )}
        </div>
      </div>
      {profileCropModal ? (
        <MediaCropModal
          isOpen={Boolean(profileCropModal)}
          previewUrl={profileCropModal.previewUrl}
          name={profileCropModal.name}
          aspectOptions={profileCropModal.aspectOptions}
          autoOption={profileCropModal.autoOption}
          initialCrop={profileCropModal.initialCrop}
          selectionShape={profileCropModal.selectionShape}
          onConfirm={handleConfirmProfileCrop}
          onClose={handleCloseProfileCropModal}
        />
      ) : null}
      {profileMediaViewer && profileViewerPost ? (
        <PostMediaViewer
          post={profileViewerPost}
          mediaItems={profileViewerMediaItems}
          activeIndex={0}
          showComments={false}
          allowNavigation={false}
          allowCommentsToggle={false}
          onClose={handleCloseProfileMediaViewer}
        />
      ) : null}
      <ConfirmationDialog
        isOpen={isEditCloseConfirmOpen}
        title="Descartar cambios"
        description="Si cierras ahora, se perderán los cambios del perfil. ¿Quieres continuar?"
        confirmLabel="Cerrar"
        cancelLabel="Cancelar"
        onCancel={handleCancelEditClose}
        onConfirm={handleConfirmEditClose}
      />
      <ConfirmationDialog
        isOpen={isUnfollowConfirmOpen}
        title={`Dejar de seguir a ${profileDisplayName}`}
        description="Esta acción detendrá los avisos y la actividad destacada de este perfil en tu inicio. Podrás volver a seguirlo en cualquier momento desde aquí."
        confirmLabel="Dejar de seguir"
        cancelLabel="Cancelar"
        onCancel={handleCancelUnfollow}
        onConfirm={handleConfirmUnfollow}
      />
      <ConfirmationDialog
        isOpen={isReputationDialogOpen}
        title="Reputación del usuario"
        description="La reputación va de 0 a 120. Un valor bajo indica noticias falsas o de mala calidad, mientras que un valor alto indica noticias fiables y de buena calidad."
        closeLabel="Cerrar"
        onClose={handleCloseReputationDialog}
      />
    </div>
  );
}
