/**
 * Spanish locale namespace for `signup`.
 *
 * @type {Record<string, unknown>}
 */
const signup = {
  brandSubtitle: "Mantente informado con las historias más relevantes del día.",
  heroTitle: "Únete a la conversación",
  heroSubtitle: "Crea tu cuenta y comienza a compartir tus historias.",
  handleLabel: "Usuario",
  handlePlaceholder: "@mi_usuario",
  emailLabel: "Correo electrónico",
  emailPlaceholder: "tu@correo.com",
  passwordLabel: "Contraseña",
  passwordConfirmLabel: "Confirmar contraseña",
  passwordPlaceholder: "••••••••••",
  showPasswordAria: "Mostrar contraseña",
  hidePasswordAria: "Ocultar contraseña",
  agreeTerms: "Acepto los",
  registering: "Creando cuenta…",
  signUp: "Registrarse",
  signIn: "Inicia sesión",
  hasAccount: "¿Ya tienes cuenta?",
  highlights: {
    security: {
      title: "Tu privacidad es importante",
      description:
        "Contraseñas encriptadas y datos protegidos con estándares de seguridad internacionales.",
    },
    personalization: {
      title: "Personalización total",
      description:
        "Configura tu perfil, elige tus temas favoritos y sigue lo que más te importa.",
    },
    community: {
      title: "Comunidad global",
      description:
        "Conecta con periodistas, analistas y ciudadanos de todo el mundo.",
    },
  },
  validation: {
    handleHint: "3-30 caracteres (letras, números, guiones y guiones bajos)",
    emailHint: "Correo electrónico válido requerido",
    passwordHint: "Mínimo 8 caracteres, con mayúscula, número y símbolo especial",
  },
  errors: {
    emptyFields: "Completa todos los campos",
    invalidEmail: "El correo electrónico no es válido",
    invalidHandle: "El usuario debe tener 3-30 caracteres (letras, números, guiones y guiones bajos)",
    invalidPassword: "La contraseña debe tener al menos 8 caracteres",
    passwordMismatch: "Las contraseñas no coinciden",
    handleAlreadyTaken: "Este usuario ya está en uso",
    emailAlreadyTaken: "Este correo electrónico ya está registrado",
    weakPassword:
      "La contraseña debe incluir mayúscula, minúscula, número y carácter especial",
    registration: "Error durante el registro. Intenta más tarde.",
  },
};

export default signup;
