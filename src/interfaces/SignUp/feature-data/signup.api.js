import { normalizeProfileShape } from "@/repositories/shared";
import http from "@/api/httpClient";

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;
const HANDLE_REGEX = /^@?[a-zA-Z0-9_-]{3,30}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const SIGNUP_ERROR_KEYS = {
  emptyFields: "signup.errors.emptyFields",
  invalidEmail: "signup.errors.invalidEmail",
  invalidHandle: "signup.errors.invalidHandle",
  invalidPassword: "signup.errors.invalidPassword",
  passwordMismatch: "signup.errors.passwordMismatch",
  handleAlreadyTaken: "signup.errors.handleAlreadyTaken",
  emailAlreadyTaken: "signup.errors.emailAlreadyTaken",
  weakPassword: "signup.errors.weakPassword",
  registration: "signup.errors.registration",
};

export const SIGNUP_VALIDATION_RULES = {
  handle: {
    minLength: 3,
    maxLength: 30,
    pattern: HANDLE_REGEX,
    hint: "signup.validation.handleHint",
  },
  email: {
    pattern: EMAIL_REGEX,
    hint: "signup.validation.emailHint",
  },
  password: {
    minLength: MIN_PASSWORD_LENGTH,
    maxLength: MAX_PASSWORD_LENGTH,
    hint: "signup.validation.passwordHint",
  },
};

class SignUpAuthError extends Error {
  constructor(messageKey) {
    super(messageKey);
    this.name = "SignUpAuthError";
    this.messageKey = messageKey;
  }
}

function isRejectedAuthResponse(error) {
  return [400, 401, 403, 409, 422].includes(
    Number(error?.status ?? error?.response?.status ?? 0)
  );
}

/**
 * Sanitiza entrada de usuario para prevenir XSS.
 * Remueve caracteres especiales peligrosos pero mantiene los válidos.
 *
 * @param {string} input - Valor a sanitizar.
 * @returns {string} Valor sanitizado.
 */
function sanitizeInput(input) {
  if (typeof input !== "string") {
    return "";
  }
  return input
    .trim()
    .replace(/[<>"/]/g, "") // Previene XSS básico
    .substring(0, 256); // Limita longitud
}

/**
 * Valida el formato y contenido de un handle.
 *
 * @param {string} handle - Handle a validar.
 * @returns {{valid: boolean, error?: string}}
 */
export function validateHandle(handle) {
  const sanitized = sanitizeInput(handle);

  if (!sanitized) {
    return { valid: false, error: SIGNUP_ERROR_KEYS.emptyFields };
  }

  if (sanitized.length < SIGNUP_VALIDATION_RULES.handle.minLength) {
    return { valid: false, error: SIGNUP_ERROR_KEYS.invalidHandle };
  }

  if (sanitized.length > SIGNUP_VALIDATION_RULES.handle.maxLength) {
    return { valid: false, error: SIGNUP_ERROR_KEYS.invalidHandle };
  }

  // Normaliza handle (remueve @ si existe)
  const normalizedHandle = sanitized.startsWith("@") ? sanitized.slice(1) : sanitized;

  if (!SIGNUP_VALIDATION_RULES.handle.pattern.test(normalizedHandle)) {
    return { valid: false, error: SIGNUP_ERROR_KEYS.invalidHandle };
  }

  return { valid: true };
}

/**
 * Valida el formato de un email.
 *
 * @param {string} email - Email a validar.
 * @returns {{valid: boolean, error?: string}}
 */
export function validateEmail(email) {
  const sanitized = sanitizeInput(email);

  if (!sanitized) {
    return { valid: false, error: SIGNUP_ERROR_KEYS.emptyFields };
  }

  if (!SIGNUP_VALIDATION_RULES.email.pattern.test(sanitized)) {
    return { valid: false, error: SIGNUP_ERROR_KEYS.invalidEmail };
  }

  return { valid: true };
}

/**
 * Valida la fortaleza de una contraseña.
 * Requiere: mínimo 8 caracteres, al menos una mayúscula, un número y un carácter especial.
 *
 * @param {string} password - Contraseña a validar.
 * @returns {{valid: boolean, error?: string}}
 */
export function validatePassword(password) {
  if (typeof password !== "string") {
    return { valid: false, error: SIGNUP_ERROR_KEYS.invalidPassword };
  }

  if (password.length < SIGNUP_VALIDATION_RULES.password.minLength) {
    return { valid: false, error: SIGNUP_ERROR_KEYS.invalidPassword };
  }

  if (password.length > SIGNUP_VALIDATION_RULES.password.maxLength) {
    return { valid: false, error: SIGNUP_ERROR_KEYS.invalidPassword };
  }

  // Verifica fortaleza de contraseña
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);

  if (!(hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar)) {
    return { valid: false, error: SIGNUP_ERROR_KEYS.weakPassword };
  }

  return { valid: true };
}

/**
 * Normaliza la respuesta del API de registro.
 *
 * @param {Object} [payload={}] Backend SignUpResponse payload.
 * @returns {{accessToken: string, token: string, refreshToken: string, tokenType: string, expiresIn: number, refreshExpiresIn: number, user: Object}}
 */
function normalizeSignUpResponse(payload = {}) {
  const token = String(payload.accessToken ?? payload.token ?? "").trim();
  const refreshToken = String(payload.refreshToken ?? "").trim();
  const user = payload.user ? normalizeProfileShape(payload.user) : null;

  if (!token || !refreshToken || !user) {
    throw new SignUpAuthError(SIGNUP_ERROR_KEYS.registration);
  }

  return {
    accessToken: token,
    token,
    refreshToken,
    tokenType: payload.tokenType ?? "bearer",
    expiresIn: Number(payload.expiresIn ?? 0),
    refreshExpiresIn: Number(payload.refreshExpiresIn ?? 0),
    user,
  };
}

/**
 * Registra un nuevo usuario.
 *
 * Real API mode expects `POST /auth/signup` to receive:
 * `{ handle, email, password, passwordConfirm }`
 * and return: `{ accessToken, refreshToken, tokenType, expiresIn, refreshExpiresIn, user }`
 *
 * @param {Object} credentials
 * @param {string} credentials.handle - Handle/username del usuario.
 * @param {string} credentials.email - Email del usuario.
 * @param {string} credentials.password - Contraseña.
 * @param {string} credentials.passwordConfirm - Confirmación de contraseña.
 * @returns {Promise<{token: string, user: Object}>}
 */
export async function signUpRequest({ handle, email, password, passwordConfirm }) {
  const handleValue = sanitizeInput(handle);
  const emailValue = sanitizeInput(email);
  const passwordValue = typeof password === "string" ? password : "";
  const passwordConfirmValue = typeof passwordConfirm === "string" ? passwordConfirm : "";

  // Validación de campos vacíos
  if (!handleValue || !emailValue || !passwordValue || !passwordConfirmValue) {
    throw new SignUpAuthError(SIGNUP_ERROR_KEYS.emptyFields);
  }

  // Validación de handle
  const handleValidation = validateHandle(handleValue);
  if (!handleValidation.valid) {
    throw new SignUpAuthError(handleValidation.error);
  }

  // Validación de email
  const emailValidation = validateEmail(emailValue);
  if (!emailValidation.valid) {
    throw new SignUpAuthError(emailValidation.error);
  }

  // Validación de contraseña
  const passwordValidation = validatePassword(passwordValue);
  if (!passwordValidation.valid) {
    throw new SignUpAuthError(passwordValidation.error);
  }

  // Validación de coincidencia de contraseñas
  if (passwordValue !== passwordConfirmValue) {
    throw new SignUpAuthError(SIGNUP_ERROR_KEYS.passwordMismatch);
  }

  try {
    const data = await http.post(
      "/auth/signup",
      {
        handle: handleValue.startsWith("@") ? handleValue.slice(1) : handleValue,
        email: emailValue,
        password: passwordValue,
        passwordConfirm: passwordConfirmValue,
      },
      {
        auth: false,
      }
    );
    return normalizeSignUpResponse(data);
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Sign Up API request failed", error);
    }

    // Manejo de errores específicos
    const status = Number(error?.status ?? error?.response?.status ?? 0);
    if (status === 409) {
      // Conflicto: usuario o email ya existe
      const message = error?.message ?? "";
      if (message.toLowerCase().includes("handle")) {
        throw new SignUpAuthError(SIGNUP_ERROR_KEYS.handleAlreadyTaken);
      }
      if (message.toLowerCase().includes("email")) {
        throw new SignUpAuthError(SIGNUP_ERROR_KEYS.emailAlreadyTaken);
      }
    }

    if (isRejectedAuthResponse(error)) {
      throw new SignUpAuthError(SIGNUP_ERROR_KEYS.registration);
    }

    throw error;
  }
}
