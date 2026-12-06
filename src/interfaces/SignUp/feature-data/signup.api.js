import { normalizeUserShape } from "@/contracts";
import http from "@/api/httpClient";

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;
const HANDLE_REGEX = /^@?[a-zA-Z0-9_-]{3,30}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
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

/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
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
 * Sanitizes user input to prevent XSS.
 * Removes dangerous special characters but keeps valid ones.
 *
 * @param {string} input - Value to sanitize.
 * @returns {string} Sanitized value.
 */
function sanitizeInput(input) {
  if (typeof input !== "string") {
    return "";
  }
  return input
    .trim()
    .replace(/[<>"/]/g, "") // Prevents basic XSS
    .substring(0, 256); // Limits length
}

/**
 * Validates the format and content of a handle.
 *
 * @param {string} handle - Handle to validate.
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

  // Normalize handle (removes @ if present)
  const normalizedHandle = sanitized.startsWith("@") ? sanitized.slice(1) : sanitized;

  if (!SIGNUP_VALIDATION_RULES.handle.pattern.test(normalizedHandle)) {
    return { valid: false, error: SIGNUP_ERROR_KEYS.invalidHandle };
  }

  return { valid: true };
}

/**
 * Validates the format of an email.
 *
 * @param {string} email - Email to validate.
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
 * Validates password strength.
 * Requires: minimum 8 characters, at least one uppercase letter, one number, and one special character.
 *
 * @param {string} password - Password to validate.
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

  // Check password strength
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*()_+\-=\]{};':"\\|,.<>?]/.test(password);

  if (!(hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar)) {
    return { valid: false, error: SIGNUP_ERROR_KEYS.weakPassword };
  }

  return { valid: true };
}

/**
 * Normalize the registration API response.
 *
 * @param {Object} [payload={}] Backend SignUpResponse payload.
 * @returns {{accessToken: string, token: string, refreshToken: string, tokenType: string, expiresIn: number, refreshExpiresIn: number, user: Object}}
 */
function normalizeSignUpResponse(payload = {}) {
  const token = String(payload.accessToken ?? payload.token ?? "").trim();
  const refreshToken = String(payload.refreshToken ?? "").trim();
  const user = payload.user ? normalizeUserShape(payload.user) : null;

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
 * Registers a new user.
 *
 * Real API mode expects `POST /auth/signup` to receive:
 * `{ handle, email, password, passwordConfirm }`
 * and return: `{ accessToken, refreshToken, tokenType, expiresIn, refreshExpiresIn, user }`
 *
 * @param {Object} credentials
 * @param {string} credentials.handle - User handle/username.
 * @param {string} credentials.email - User email.
 * @param {string} credentials.password - Password.
 * @param {string} credentials.passwordConfirm - Password confirmation.
 * @returns {Promise<{token: string, user: Object}>}
 */
export async function signUpRequest({ handle, email, password, passwordConfirm }) {
  const handleValue = sanitizeInput(handle);
  const emailValue = sanitizeInput(email);
  const passwordValue = typeof password === "string" ? password : "";
  const passwordConfirmValue = typeof passwordConfirm === "string" ? passwordConfirm : "";

  // Validate empty fields
  if (!handleValue || !emailValue || !passwordValue || !passwordConfirmValue) {
    throw new SignUpAuthError(SIGNUP_ERROR_KEYS.emptyFields);
  }

  // Validate handle
  const handleValidation = validateHandle(handleValue);
  if (!handleValidation.valid) {
    throw new SignUpAuthError(handleValidation.error);
  }

  // Validate email
  const emailValidation = validateEmail(emailValue);
  if (!emailValidation.valid) {
    throw new SignUpAuthError(emailValidation.error);
  }

  // Validate password
  const passwordValidation = validatePassword(passwordValue);
  if (!passwordValidation.valid) {
    throw new SignUpAuthError(passwordValidation.error);
  }

  // Validate password match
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
    
    // Handle specific errors
    const status = Number(error?.status ?? error?.response?.status ?? 0);
    if (status === 409) {
      // Conflict: user or email already exists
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
