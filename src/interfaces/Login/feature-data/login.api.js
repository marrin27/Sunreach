import { translateStatic } from "../../../i18n/translateStatic";
import { getProfileByHandle } from "../../../repositories/profile/selectors";

const VALID_EMAIL = "redaccion@247.com";
const VALID_PASSWORD = "demo1234";
const USER_HANDLE = "@tu_redaccion";

export async function loginWithEmail({ email, password }) {
  await new Promise((r) => setTimeout(r, 500));

  if (!email || !password) {
    throw new Error(translateStatic("login.errors.emptyFields", {}, "Completa email y contraseña"));
  }

  if (email !== VALID_EMAIL || password !== VALID_PASSWORD) {
    throw new Error(translateStatic("login.errors.invalidCredentials", {}, "Credenciales incorrectas"));
  }

  const user = getProfileByHandle(USER_HANDLE);

  return {
    token: "mock.jwt." + Date.now(),
    user,
  };
}
