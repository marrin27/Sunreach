/**
 * French locale namespace for `composer`.
 *
 * @type {Record<string, unknown>}
 */
const composer = {
  pollPendingEndpoint: "Les sondages sont encore en développement : le endpoint du backend n'est pas encore disponible.",
  createNewsTitle: "Créer une publication",
  editNewsTitle: "Modifier la publication",
  editOpinionTitle: "Modifier l'opinion",
  addNewsAriaLabel: "Créer une publication",
  multipleAnswer: "Réponse multiple",
  optionNumber: "Option {{number}}",
  durationDays: "Durée (jours)",
  addMedia: "Ajouter une image ou une vidéo",
  addLink: "Ajouter un lien",
  attachmentsRequired: "Ajoutez au moins une ressource multimédia ou un lien.",
  attachmentsRequiredError:
    "Ajoutez au moins une ressource multimédia ou un lien. Ce champ ne peut pas être vide.",
  opinionFormat: "Format d'opinion",
  addPageTitle: "Ajouter une nouvelle page à cette news",
  addPage: "Ajouter une page",
  publishing: "Publication en cours...",
  publish: "Publier",
  audience: "Public cible",
  allAudiences: "Tous",
  pageLabel: "Page {{number}}",
  deletePage: "Supprimer la page",
  whatsHappening: "Que se passe-t-il ?",
  describeNewsRequired: "Décrivez la news. Ce champ ne peut pas être vide.",
  topicPlaceholder: "Écrivez le sujet...",
  removeTopic: "Retirer le sujet",
  editTopicAria: "Cliquez pour modifier le sujet",
  linkPlaceholder: "Collez le lien ici...",
  editTopicOptional: "Modifier le sujet (optionnel)",
  addTopicOptional: "Ajouter un sujet (optionnel)",
  openLabel: "Ouvrir le compositeur de news",
  selectCropLabel: "Sélectionner le recadrage",
  removeFileLabel: "Retirer le fichier",
  removeLinkLabel: "Retirer le lien",
  addOptionLabel: "Ajouter une option",
  attachMediaLabel: "Joindre un média",
  crop: {
    square: "Recadrage carré (1:1)",
    portrait: "Recadrage vertical (4:5)",
    landscape: "Recadrage horizontal (16:9)",
  },
  opinionTypes: {
    default: "Sans format",
    ama: "AMA",
    debate: "Débat",
    poll: "Sondage",
  },
};

export default composer;
