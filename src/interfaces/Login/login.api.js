export async function loginWithEmail({ email, password }) {
  await new Promise(r => setTimeout(r, 500));
  if (!email || !password) throw new Error("Completa email y contraseña");
  return { token: "fake.jwt.token", user: { email } };
}
