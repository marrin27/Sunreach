/**
 * French locale namespace for `signup`.
 *
 * @type {Record<string, unknown>}
 */
const signup = {
  brandSubtitle: "Restez informé des histoires les plus pertinentes du jour.",
  heroTitle: "Rejoignez la conversation",
  heroSubtitle: "Créez votre compte et commencez à partager vos histoires.",
  handleLabel: "Nom d'utilisateur",
  handlePlaceholder: "@mon_utilisateur",
  emailLabel: "Adresse e-mail",
  emailPlaceholder: "votre@email.com",
  passwordLabel: "Mot de passe",
  passwordConfirmLabel: "Confirmer le mot de passe",
  passwordPlaceholder: "••••••••••",
  showPasswordAria: "Afficher le mot de passe",
  hidePasswordAria: "Masquer le mot de passe",
  agreeTerms: "J'accepte les",
  registering: "Création du compte…",
  signUp: "S'inscrire",
  signIn: "Se connecter",
  hasAccount: "Vous avez déjà un compte?",
  highlights: {
    security: {
      title: "Votre confidentialité est importante",
      description:
        "Mots de passe chiffrés et données protégées selon les normes de sécurité internationales.",
    },
    personalization: {
      title: "Personnalisation complète",
      description:
        "Configurez votre profil, choisissez vos sujets préférés et suivez ce qui vous importe.",
    },
    community: {
      title: "Communauté mondiale",
      description:
        "Connectez-vous avec des journalistes, des analystes et des citoyens du monde entier.",
    },
  },
  validation: {
    handleHint: "3-30 caractères (lettres, chiffres, tirets et traits de soulignement)",
    emailHint: "Adresse e-mail valide requise",
    passwordHint: "Au moins 8 caractères avec majuscule, chiffre et caractère spécial",
  },
  errors: {
    emptyFields: "Veuillez remplir tous les champs",
    invalidEmail: "L'adresse e-mail n'est pas valide",
    invalidHandle: "Le nom d'utilisateur doit contenir 3-30 caractères (lettres, chiffres, tirets et traits de soulignement)",
    invalidPassword: "Le mot de passe doit contenir au moins 8 caractères",
    passwordMismatch: "Les mots de passe ne correspondent pas",
    handleAlreadyTaken: "Ce nom d'utilisateur est déjà utilisé",
    emailAlreadyTaken: "Cette adresse e-mail est déjà enregistrée",
    weakPassword:
      "Le mot de passe doit inclure une majuscule, une minuscule, un chiffre et un caractère spécial",
    registration: "Erreur lors de l'inscription. Veuillez réessayer plus tard.",
  },
};

export default signup;
