import { getProfileByHandle } from "../../../repositories/profile/selectors";

const VALID_EMAIL = "redaccion@247.com";
const VALID_PASSWORD = "demo1234";
const USER_HANDLE = "@tu_redaccion";

export const LOGIN_ERROR_KEYS = {
  emptyFields: "login.errors.emptyFields",
  invalidCredentials: "login.errors.invalidCredentials",
};

class LoginAuthError extends Error {
  constructor(messageKey) {
    super(messageKey);
    this.name = "LoginAuthError";
    this.messageKey = messageKey;
  }
}

/**
 * Authenticates the demo user against the local mock credentials.
 *
 * This module returns the canonical current-user profile from the profile
 * repository so authenticated state and profile screens share the same
 * identity data.
 *
 * @param {Object} credentials
 * @param {string} credentials.email Email entered by the user.
 * @param {string} credentials.password Password entered by the user.
 * @returns {Promise<{token: string, user: Object}>}
 */
export async function loginWithEmail({ email, password }) {
  await new Promise((resolve) => setTimeout(resolve, 500));

  if (!email || !password) {
    throw new LoginAuthError(LOGIN_ERROR_KEYS.emptyFields);
  }

  if (email !== VALID_EMAIL || password !== VALID_PASSWORD) {
    throw new LoginAuthError(LOGIN_ERROR_KEYS.invalidCredentials);
  }

  const user = getProfileByHandle(USER_HANDLE);

  return {
    token: "mock.jwt." + Date.now(),
    user,
  };
}
