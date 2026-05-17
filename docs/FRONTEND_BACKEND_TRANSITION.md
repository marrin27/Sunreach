# Guia de transicion frontend -> backend

Este documento explica como migrar una parte del proyecto desde logica simulada en frontend a endpoints reales de backend. Usa Auth/Login como ejemplo concreto porque ya se aplico esta transicion.

## Regla principal

El frontend puede simular comportamiento de backend solo mientras no exista endpoint. Cuando el backend expone un endpoint para esa operacion, el frontend debe eliminar la regla local y quedarse con:

- Construccion de request.
- Validaciones simples de UX.
- Llamada HTTP.
- Adaptacion minima de DTO backend a modelo UI.
- Renderizado de loading/error/success.

El backend debe quedarse con:

- Validacion real de credenciales.
- Normalizacion de identificadores, emails y handles.
- Permisos.
- Reglas de negocio.
- Persistencia.
- Ids definitivos.
- Conteos oficiales.
- Limites persistentes.

## Plantilla de migracion

Para migrar cualquier dominio:

1. Localiza la funcion frontend que hoy simula backend.
2. Identifica si existe endpoint equivalente.
3. Separa mock y real:
   - Mock: solo para `NEXT_PUBLIC_API_MODE=mock`.
   - Real: llama al endpoint y no cae a mock si falla.
4. Elimina validaciones de negocio del frontend si ya las hace backend.
5. Mantiene solo validaciones triviales de formulario.
6. Crea una funcion de adaptacion de response si el contrato backend no coincide 1:1 con la UI.
7. Mueve llamadas HTTP a un archivo `.api.js`, repositorio o modulo de auth, nunca directamente al JSX.
8. Documenta cualquier simulacion pendiente en `docs/BACKEND_TODO.md`.
9. Ejecuta tests/build.

## Caso aplicado: Login

### Contrato backend

Endpoint real:

```http
POST /api/v1/auth/login
```

Request:

```json
{
  "identifier": "@BilbaoVigilante",
  "password": "stringst"
}
```

Response:

```json
{
  "accessToken": "string",
  "tokenType": "bearer",
  "expiresIn": 0,
  "user": {
    "_id": "string",
    "displayName": "string",
    "handle": "string"
  }
}
```

Endpoint de sesion:

```http
GET /api/v1/auth/me
```

## Paso 1: configurar base HTTP

Archivo:

```text
src/api/httpClient.js
```

Objetivo:

- Centralizar URL base.
- Enviar JSON.
- Adjuntar `Authorization` cuando exista token.

Codigo relevante:

```js
const DEFAULT_BASE_URL = "http://localhost:8000/api/v1";
```

La ruta real se construye aqui:

```js
const url = path.startsWith("http") ? path : `${getApiBaseUrl()}${path}`;
```

Por eso esta llamada:

```js
http.post("/auth/login", payload);
```

se convierte en:

```text
http://localhost:8000/api/v1/auth/login
```

El token se adjunta en el mismo cliente:

```js
if (token && !normalizedHeaders.has("Authorization")) {
  normalizedHeaders.set("Authorization", `Bearer ${token}`);
}
```

Regla para futuras migraciones:

No usar `fetch` directo en componentes. Crear una funcion API/repositorio y dejar que `httpClient` gestione base URL, headers y JSON.

## Paso 2: sustituir credenciales legacy por endpoint real

Archivo:

```text
src/interfaces/Login/feature-data/login.api.js
```

Funcion migrada:

```js
export async function loginRequest({ identifier, password }) {
  ...
}
```

### Antes

El frontend tenia comportamiento legacy de este tipo:

```js
const VALID_EMAIL = "redaccion@247.com";
const VALID_PASSWORD = "demo1234";

if (email !== VALID_EMAIL || password !== VALID_PASSWORD) {
  throw new LoginAuthError(LOGIN_ERROR_KEYS.invalidCredentials);
}
```

Problema:

- El frontend estaba decidiendo si las credenciales eran validas.
- Eso es responsabilidad del backend.
- Impedia entrar con usuarios reales.

### Despues

En modo real, el frontend solo valida presencia y longitud minima de password:

```js
const identifierValue = typeof identifier === "string" ? identifier : "";
const passwordValue = typeof password === "string" ? password : "";

if (!identifierValue.trim() || !passwordValue || passwordValue.length < MIN_PASSWORD_LENGTH) {
  throw new LoginAuthError(LOGIN_ERROR_KEYS.emptyFields);
}
```

Despues envia al backend el `identifier` tal como lo escribio el usuario:

```js
const data = await http.post("/auth/login", {
  identifier: identifierValue,
  password: passwordValue,
});
```

Importante:

- Se usa `trim()` solo para saber si el campo esta vacio.
- No se envia `identifierValue.trim()`.
- No se normaliza email.
- No se quita ni anade `@`.
- No se decide si el usuario existe.

Eso lo hace el backend.

## Paso 3: mantener mock solo como modo mock

Archivo:

```text
src/interfaces/Login/feature-data/login.api.js
```

Funcion:

```js
async function loginWithMockCredentials({ identifier, password }) {
  ...
}
```

Uso:

```js
if (!isMockApiMode()) {
  // llamada real
}

return loginWithMockCredentials({
  identifier: identifierValue,
  password: passwordValue,
});
```

Regla:

- Si `NEXT_PUBLIC_API_MODE=real`, una caida del endpoint no debe autenticar con mock.
- Si `NEXT_PUBLIC_API_MODE=mock`, el mock mantiene la app usable sin backend.

En login real, si falla la API:

```js
catch (error) {
  if (process.env.NODE_ENV !== "production") {
    console.warn("Login API request failed", error);
  }
  throw error;
}
```

Esto evita falsos positivos: no parece que el login funciona cuando el backend realmente ha fallado.

## Paso 4: adaptar response backend al contrato UI

Archivo:

```text
src/interfaces/Login/feature-data/login.api.js
```

Funcion:

```js
function normalizeLoginResponse(payload = {}) {
  const token = String(payload.accessToken ?? payload.token ?? "").trim();
  const user = payload.user ? normalizeProfileShape(payload.user) : null;

  if (!token || !user) {
    throw new Error("La respuesta de la API no es valida");
  }

  return {
    token,
    tokenType: payload.tokenType ?? "bearer",
    expiresIn: Number(payload.expiresIn ?? 0),
    user,
  };
}
```

Por que existe:

- Backend devuelve `accessToken`.
- El frontend ya usa internamente `token`.
- Cambiar toda la app para renombrar `token` no aporta valor.
- La adaptacion se hace en el borde de API.

Permitido:

```js
accessToken -> token
_id -> id
```

No permitido:

```js
identifier -> email normalizado
handle sin @ -> handle con @
roles calculados localmente
credenciales validadas localmente
```

## Paso 5: persistir sesion en una capa de auth

Archivo:

```text
src/application/auth/authSession.js
```

Funciones:

```js
persistClientAuthToken(token, { remember, user });
persistClientAuthUser(user);
clearClientAuthSession();
readClientAuthUser();
```

Uso desde login:

Archivo:

```text
src/interfaces/Login/hooks/useLoginController.js
```

Fragmento:

```js
const res = await loginRequest({ identifier, password });
persistClientAuthToken(res.token, { remember: rememberMe, user: res.user });
onLogin?.(res.user);
```

Por que:

- El hook de UI no conoce `accessToken`.
- El hook solo recibe el contrato interno `{ token, user }`.
- La persistencia queda fuera del JSX y fuera del formulario.

## Paso 6: crear endpoint de sesion autenticada

Archivo creado:

```text
src/application/auth/authApi.js
```

Funcion:

```js
export async function fetchAuthenticatedUser() {
  const payload = await http.get("/auth/me");
  return normalizeProfileShape(payload);
}
```

Por que se creo:

- `/auth/me` pertenece a auth global, no a la interfaz Login.
- Puede usarse al arrancar la app, en Settings, perfil propio, guards, etc.
- Evita duplicar `http.get("/auth/me")` por varias vistas.

## Paso 7: hidratar usuario al arrancar app

Archivo:

```text
src/application/state/uiStore.js
```

Fragmento:

```js
const hasSession = hasClientAuthSession();
setIsAuthenticated(hasSession);

if (hasSession) {
  fetchAuthenticatedUser()
    .then((user) => {
      if (!isMounted) return;
      persistClientAuthUser(user);
    })
    .catch(() => {});
}
```

Responsabilidad:

- Si hay cookie/token, pedir al backend el usuario real.
- Guardar snapshot de usuario para render inicial.

Lo que no hace:

- No valida permisos.
- No reinterpreta roles.
- No decide si el token es valido de verdad. El backend lo decide al responder `/auth/me`.

## Paso 8: adaptar perfil backend a modelo UI

Archivo:

```text
src/repositories/shared/normalizers.js
```

Fragmento:

```js
id: String(safeProfile.id ?? safeProfile._id ?? ""),
```

Por que:

- Mongo/backend puede devolver `_id`.
- La UI usa `id`.
- Esta adaptacion no cambia reglas de negocio; solo compatibiliza modelos.

## Paso 9: documentar deuda temporal

Archivo:

```text
docs/BACKEND_TODO.md
```

Que se documenta ahi:

- Archivo frontend con logica temporal.
- Que comportamiento simula.
- Que endpoint backend debe sustituirlo.
- Que hay que borrar cuando el endpoint exista.

Ejemplo:

```md
## Home / News

- `src/interfaces/Home/feature-data/home.api.js`
  - Temporal: genera news mock con `id`, `newsedAt`, stats iniciales...
  - Backend esperado:
    - `GET /api/v1/news`
    - `POST /api/v1/news`
    - `POST /api/v1/news/{newsId}/comments`
  - Pendiente: en modo real no deberia caer a mock para mutaciones.
```

## Checklist para migrar otro endpoint

Usa esta lista antes de cerrar una migracion:

- [ ] Existe contrato backend claro: metodo, ruta, request, response.
- [ ] La llamada vive en `.api.js`, repositorio o modulo de dominio, no en JSX.
- [ ] La ruta se pasa como relativa a `httpClient`: `"/auth/login"`, no URL completa en componente.
- [ ] El frontend no normaliza datos que el backend ya normaliza.
- [ ] El frontend valida solo cosas simples: requerido, longitud, formato basico.
- [ ] La response se adapta en una funcion clara de borde.
- [ ] En modo real, los errores reales no caen silenciosamente a mock.
- [ ] El mock queda solo para `NEXT_PUBLIC_API_MODE=mock`.
- [ ] Si se elimina una regla frontend, se borra el codigo legacy asociado.
- [ ] Si queda simulacion temporal, se anota en `docs/BACKEND_TODO.md`.
- [ ] Se ejecuta test/build.

## Como reconocer codigo que debe moverse al backend

Debe moverse si ves codigo frontend que:

- Comprueba si un usuario tiene permiso real.
- Decide roles de admin/moderador.
- Genera ids definitivos.
- Aplica limites persistentes.
- Actualiza contadores oficiales.
- Decide si una entidad existe de verdad.
- Normaliza email/handle/identifier de dominio.
- Crea relaciones persistentes entre entidades.

Puede quedarse si:

- Solo adapta nombres para la UI.
- Solo prepara request.
- Solo muestra estado visual.
- Solo valida campos simples antes de enviar.
- Solo mantiene estado optimista reversible.

## Resumen del patron

El patron correcto es:

```text
Componente/Hooks UI
  -> funcion API/repositorio del dominio
  -> httpClient
  -> backend
  -> adaptador DTO/UI
  -> estado/render
```

El patron que hay que evitar es:

```text
Componente/Hooks UI
  -> reglas de negocio
  -> permisos
  -> ids
  -> mock en modo real
  -> render
```
