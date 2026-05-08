/**
 * French locale namespace for `media`.
 *
 * @type {Record<string, unknown>}
 */
const media = {
  openVideoLabel: "Ouvrir la vidéo",
  viewerLabel: "Visionneuse multimédia de la publication",
  mediaViewerLabel: "Visionneuse multimédia de la publication",
  openEnlargedLabel: "Ouvrir l'image agrandie",
  openImageLabel: "Ouvrir l'image agrandie",
  previousContent: "Contenu précédent",
  nextContent: "Contenu suivant",
  detailCommentsAria: "Détail et commentaires de la publication",
  videoProgressBar: "Barre de progression de la vidéo",
  noGraphicContent: "Aucun contenu graphique disponible.",
  resetCropLabel: "Réinitialiser le recadrage",
  zoomLabel: "Zoom de l'image",
  discardChangesLabel: "Annuler les ajustements",
  settingsLabel: "Paramètres",
  volumeControlLabel: "Contrôle du volume",
  videoSettingsUnavailableLabel: "Paramètres vidéo (non disponible)",
  errors: {
    readImage: "Impossible de lire l'image",
    readVideo: "Impossible de lire la vidéo",
  },
  validation: {
    defaultFileName: "Le fichier",
    imageLabel: "image",
    videoLabel: "vidéo",
    format: "{{name}} n'est pas un {{mediaLabel}} autorisé.",
    sizeMin: "{{name}} est inférieur au poids minimum.",
    sizeMax: "{{name}} dépasse le poids maximum autorisé.",
    ratio: "{{name}} ne respecte pas les rapports d'aspect autorisés.",
    resolutionMin: "{{name}} n'atteint pas la résolution minimale.",
    durationMax: "{{name}} dépasse la durée maximale.",
    default: "{{name}} ne répondit pas aux exigences.",
  },
};

export default media;
