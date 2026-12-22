/**
 * English locale namespace for `signup`.
 *
 * @type {Record<string, unknown>}
 */
const signup = {
  brandSubtitle: "Stay informed with the most relevant stories of the day.",
  heroTitle: "Join the conversation",
  heroSubtitle: "Create your account and start sharing your stories.",
  handleLabel: "Username",
  handlePlaceholder: "@my_user",
  emailLabel: "Email address",
  emailPlaceholder: "your@email.com",
  passwordLabel: "Password",
  passwordConfirmLabel: "Confirm password",
  passwordPlaceholder: "••••••••••",
  showPasswordAria: "Show password",
  hidePasswordAria: "Hide password",
  agreeTerms: "I agree to the",
  registering: "Creating account…",
  signUp: "Sign up",
  signIn: "Sign in",
  hasAccount: "Already have an account?",
  highlights: {
    security: {
      title: "Your privacy matters",
      description:
        "Encrypted passwords and data protected with international security standards.",
    },
    personalization: {
      title: "Complete personalization",
      description:
        "Configure your profile, choose your favorite topics and follow what matters to you.",
    },
    community: {
      title: "Global community",
      description:
        "Connect with journalists, analysts and citizens from around the world.",
    },
  },
  validation: {
    handleHint: "3-30 characters (letters, numbers, hyphens and underscores)",
    emailHint: "Valid email address required",
    passwordHint: "At least 8 characters with uppercase, number and special character",
  },
  errors: {
    emptyFields: "Please fill in all fields",
    invalidEmail: "Email address is not valid",
    invalidHandle: "Username must be 3-30 characters (letters, numbers, hyphens and underscores)",
    invalidPassword: "Password must be at least 8 characters long",
    passwordMismatch: "Passwords do not match",
    handleAlreadyTaken: "This username is already in use",
    emailAlreadyTaken: "This email address is already registered",
    weakPassword:
      "Password must include uppercase, lowercase, number and special character",
    registration: "Error during registration. Please try again later.",
  },
};

export default signup;
