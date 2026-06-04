# Guia practica para conectar frontend a endpoints reales

Objetivo del documento: responder "si ya tengo un endpoint real, que tengo que tocar en el frontend para conectarlo bien, eliminar la simulacion local y verificar que funciona".

Usa esta guia cada vez que un endpoint de backend ya exista y quieras conectar una parte concreta del frontend.

## Resultado esperado

Al terminar una migracion:

- El componente no llama al backend directamente.
- La llamada vive en el archivo que la estructura permite localizar sin conocer
  la historia del codigo: `.api.js` de la interfaz si solo esa vista consume el
  endpoint, o repositorio/modulo de dominio si varias vistas comparten ese
  contrato.
- El frontend envia el DTO que espera el backend.
- El frontend no normaliza campos que ya normaliza el backend.
- El frontend no conserva reglas de negocio que ya hace backend.
- Los errores reales no caen a mock silenciosamente.
- La UI solo navega o confirma exito cuando la respuesta backend es valida.
- Las simulaciones que queden estan documentadas en `docs/BACKEND_TODO.md`.

## Paso 0: recopila el contrato backend

Antes de tocar codigo, escribe estos datos:

```text
Metodo:
Ruta:
Request body:
Response success:
Response error:
Necesita Authorization:
Debe refrescar/validar sesion despues:
```

Ejemplo Login:

```text
Metodo: POST
Ruta: /api/v1/auth/login
Request body: { identifier, password }
Response success: { accessToken, refreshToken, tokenType, expiresIn, refreshExpiresIn, user }
Response error: 401 Invalid credentials, 422 Validation error
Necesita Authorization: no
Debe refrescar/validar sesion despues: si, GET /api/v1/auth/me
```

## Paso 1: localiza el punto de entrada UI

Busca donde el usuario dispara la accion.

Ejemplo Login:

```text
src/interfaces/Login/hooks/useLoginController.js
```

Funcion:

```js
async function handleSubmit(event) {
  ...
}
```

Ese hook no debe contener detalles del backend como `accessToken`, URL absoluta o `fetch`. Su trabajo es:

- Leer estado del formulario.
- Llamar a una funcion API.
- Manejar loading/error.
- Persistir o actualizar estado si la API responde bien.

## Paso 2: localiza o crea el archivo API/repositorio

La llamada al endpoint debe vivir en el minimo subarbol comun real.

Ejemplos:

```text
Login/Auth global:
src/interfaces/Login/feature-data/login.api.js
src/application/auth/authApi.js

Home/News:
src/interfaces/Home/feature-data/home.api.js

Listas:
src/features/lists/repositories/listRepository.js

Foros:
src/features/forums/repositories/*
```

Reglas:

- No pongas `fetch(...)` dentro de `.jsx`. Si encuentras llamadas directas en componentes, muevelas a `.api.js` o repositorio.
- Si el endpoint inicializa o muta solo una interfaz, usa `src/interfaces/{Vista}/feature-data/{vista}.api.js`.
- Si el mismo contrato pertenece a un dominio y tiene consumidores en varias vistas, colocalo en `src/features/{dominio}/` o en su repositorio de dominio.
- No metas una llamada especifica de vista en un selector o repositorio generico solo porque ya trata esa entidad.

## Paso 3: usa `httpClient`

Archivo central:

```text
src/api/httpClient.js
```

El cliente construye la URL final:

```js
const url = path.startsWith("http") ? path : `${getApiBaseUrl()}${path}`;
```

Por eso:

```js
http.post("/auth/login", payload);
```

## Ejemplo: migrar una entidad mock a un modelo backend

Cuando el backend cambia el modelo de datos, no basta con cambiar una card. Hay
que separar fuente canonica, adaptador temporal y ruta publica.

Ejemplo aplicado a feeds:

```text
Antes:
dos modelos separados: news y opinions
rutas separadas de detalle por tipo de contenido
helpers repartidos entre repositorios de datos y navegacion

Ahora:
docs/mongodb-model/collections/feeds.json
src/features/feeds/repositories/feedDocumentRepository.js
src/features/feeds/routing/feedRouteParams.js
src/features/feeds/routing/feedRouteService.js
app/u/[ownerSlug]/[feedType]/[publicId]/page.jsx
app/f/[ownerSlug]/[feedType]/[publicId]/page.jsx
```

La regla practica es:

1. Crear o elegir la coleccion canonica que replica backend.
2. Crear un repositorio de dominio que lea esa coleccion.
3. Crear adaptadores DTO -> UI solo para mantener la UI actual mientras se
   migra.
4. Cambiar los selectors antiguos para que consuman el repositorio nuevo.
5. Cambiar el servicio central de rutas para que genere solo el contrato backend.
6. Eliminar builders, parsers y pages antiguas cuando ya no deban ser rutas principales.

Fragmento clave:

```js
// src/features/feeds/routing/feedRouteParams.js
export function getFeedRouteParts(feed = {}) {
  const scope = getFeedRouteScope(feed);
  const ownerSlug = getFeedOwnerSlug(feed);
  const feedType = normalizeFeedType(feed.type);
  const publicId = String(feed.publicId ?? "").trim();

  if (!scope || !ownerSlug || !feedType || !publicId) {
    return null;
  }

  return { scope, ownerSlug, feedType, publicId };
}
```

El repositorio de documento no debe ser tambien el propietario de la sintaxis de
URL. Si varias vistas abren feeds, la ruta vive en `features/feeds/routing`:

```js
// src/features/feeds/routing/feedRouteService.js
buildDetailPath(feed, context) {
  const parts = getFeedRouteParts({ ...feed, routeContext: context });
  if (!parts) return null;

  return `/${parts.scope}/${encodeURIComponent(parts.ownerSlug)}/${parts.feedType}/${encodeURIComponent(parts.publicId)}`;
}
```

Con backend real, las llamadas de detalle y reacciones usan la misma identidad
publica de ruta:

```text
GET    /api/v1/feeds/{u|f}/{ownerSlug}/{news|opinion}/{publicId}
POST   /api/v1/feeds/{u|f}/{ownerSlug}/{news|opinion}/{publicId}/vote
DELETE /api/v1/feeds/{u|f}/{ownerSlug}/{news|opinion}/{publicId}/vote
POST   /api/v1/feeds/{u|f}/{ownerSlug}/{news|opinion}/{publicId}/repost
```

No se deben conservar variantes antiguas como contrato activo. Si una funcion no
puede construir `scope`, `ownerSlug`, `feedType` y `publicId`, debe devolver
`null` o error controlado, no inventar una ruta vieja.

Y el selector antiguo no debe seguir importando la coleccion vieja:

```js
// src/repositories/news/selectors.js
const newsFeeds = listFeedDocuments().filter((feed) => feed.type === "news");
return newsFeeds.map((feed) => adaptFeedDocumentToUiEntity(feed));
```

Eso permite que una UI vieja siga leyendo `newsedAt`, `replies` o `retweets`
por compatibilidad, pero esos campos ya salen de un adaptador. La fuente real es
`publishedAt`, `comments` y `reposts` dentro de `feeds`.

con:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

llama a:

```text
http://localhost:8000/api/v1/auth/login
```

### Endpoints publicos

Si el endpoint no debe llevar token, pasa `{ auth: false }`.

Ejemplo Login:

```js
const data = await http.post("/auth/login", {
  identifier: identifierValue,
  password: passwordValue,
}, {
  auth: false,
});
```

Esto evita que un token viejo viaje en `Authorization`.

### Endpoints privados

Si el endpoint necesita token, no pases nada especial. `httpClient` adjunta `Authorization` por defecto:

```js
const data = await http.get("/auth/me");
```

## Paso 4: construye el request sin hacer trabajo de backend

El frontend puede validar campos simples para UX:

```js
if (!identifierValue.trim() || !passwordValue || passwordValue.length < MIN_PASSWORD_LENGTH) {
  throw new LoginAuthError(LOGIN_ERROR_KEYS.emptyFields);
}
```

Pero no debe transformar campos que el backend ya normaliza.

Correcto:

```js
const identifierValue = typeof identifier === "string" ? identifier : "";

await http.post("/auth/login", {
  identifier: identifierValue,
  password: passwordValue,
}, {
  auth: false,
});
```

Incorrecto:

```js
const identifierValue = String(identifier).trim().toLowerCase();
const normalized = identifierValue.startsWith("@") ? identifierValue : `@${identifierValue}`;
```

Motivo: el backend ya decide si el identificador es email, handle con `@` o handle sin `@`.

## Paso 5: elimina la simulacion local si el endpoint ya existe

Cuando existe endpoint real, borra el flujo local equivalente.

Ejemplo Login, codigo legacy a eliminar:

```js
const VALID_EMAIL = "redaccion@247.com";
const VALID_PASSWORD = "demo1234";

if (email !== VALID_EMAIL || password !== VALID_PASSWORD) {
  throw new LoginAuthError(LOGIN_ERROR_KEYS.invalidCredentials);
}
```

Tambien eliminar patrones de fallback como:

```js
if (!isMockApiMode()) {
  // llamada real
}

return loginWithMockCredentials(...);
```

Estado correcto para Login:

```js
export async function loginRequest({ identifier, password }) {
  ...
  const data = await http.post("/auth/login", {
    identifier: identifierValue,
    password: passwordValue,
  }, {
    auth: false,
  });
  return normalizeLoginResponse(data);
}
```

Regla general:

- Si el backend ya tiene endpoint, el frontend no debe decidir el resultado final.
- Si el endpoint falla en modo real, la UI debe mostrar error.
- No se debe "rescatar" la accion con mock.

## Paso 6: adapta la response en el borde

Si el backend devuelve un DTO distinto al modelo que usa la UI, adapta justo despues de recibirlo.

Ejemplo Login:

```js
function normalizeLoginResponse(payload = {}) {
  const token = String(payload.accessToken ?? payload.token ?? "").trim();
  const user = payload.user ? normalizeProfileShape(payload.user) : null;

  if (!token || !user) {
    throw new LoginAuthError(LOGIN_ERROR_KEYS.auth);
  }

  return {
    token,
    tokenType: payload.tokenType ?? "bearer",
    expiresIn: Number(payload.expiresIn ?? 0),
    user,
  };
}
```

Permitido:

```js
accessToken -> token
_id -> id
```

Ejemplo Home con `GET /api/v1/feeds`:

```text
src/interfaces/Home/feature-data/home.api.js
```

El backend devuelve un envelope de feed:

```json
{
  "items": [
    {
      "entityType": "news",
      "entityId": "news-1",
      "newsedAt": "2026-05-20T10:00:00.000Z",
      "entity": {
        "text": "Aviso ciudadano"
      },
      "author": {
        "_id": "user-1",
        "displayName": "Alerta Ciudadana Bilbao",
        "handle": "@BilbaoVigilante"
      }
    }
  ]
}
```

Home no debe renderizar directamente ese envelope. Primero se adapta en el borde:

```js
export function adaptFeedItemToNews(item = {}) {
  const entity = item?.entity && typeof item.entity === "object" ? item.entity : {};
  const author = item?.author && typeof item.author === "object" ? item.author : {};

  return normalizeNewsShape({
    ...entity,
    id: String(entity.id ?? entity._id ?? item.entityId ?? ""),
    newsedAt: entity.newsedAt ?? item.newsedAt ?? null,
    displayName: entity.displayName ?? author.displayName ?? "",
    handle: entity.handle ?? author.handle ?? "",
  });
}
```

Y `listNews()` llama al endpoint real:

```js
export async function listNews() {
  if (isMockApiMode()) {
    return buildMockNews();
  }

  const data = await http.get("/feeds?source=users&limit=50&types=news");
  if (!Array.isArray(data?.items)) {
    throw new Error("La respuesta de feeds no es valida");
  }

  return data.items.map(adaptFeedItemToNews);
}
```

Aqui la adaptacion permitida es solo DTO -> UI: `entityId` pasa a `id`, `_id` puede pasar a `id`, y `author` rellena los campos visuales que las cards ya esperan. El frontend no decide permisos, orden oficial, contadores oficiales ni visibilidad del feed.

La conexion no queda completa hasta que el hook que pinta la vista use esa API segun el estado real de la interfaz:

```text
src/interfaces/Home/hooks/useHomeFeedState.js
```

```js
const activeFeedSource =
  activeFeedTab === HOME_FEED_TAB_IDS.forums ? "forums" : "users";

const data = await listNews({
  source: activeFeedSource,
  types: ["news"],
  limit: HOME_LIMITS.newsFeedMaxNews,
});
```

Esto es lo que hace que al entrar en Home se pida `source=users` y que al cambiar a la pestana Foros se pida `source=forums`. Si solo modificas el archivo `.api.js` pero el hook sigue leyendo repositorios locales, el backend no vera ninguna llamada real.

No permitido:

```js
calcular permisos finales
inventar ids definitivos
crear contadores oficiales
normalizar identifier/email/handle de dominio
```

## Paso 7: trata errores no positivos

`httpClient` lanza error cuando `response.ok` es falso. Por tanto, una respuesta `401`, `403`, `422` o `500` no llega como exito.

Ejemplo Login:

```js
function isRejectedAuthResponse(error) {
  return [400, 401, 403, 422].includes(Number(error?.status ?? error?.response?.status ?? 0));
}
```

Uso:

```js
catch (error) {
  if (isRejectedAuthResponse(error)) {
    throw new LoginAuthError(LOGIN_ERROR_KEYS.invalidCredentials);
  }
  throw error;
}
```

Regla:

- `401/403`: no autenticar, no navegar, limpiar sesion si aplica.
- `422`: mostrar error de validacion o error generico de formulario.
- `200` con payload incompleto: tratar como error inesperado.
- `500/network`: mostrar error tecnico/generico.

## Paso 8: decide si hace falta una verificacion posterior

Algunos endpoints devuelven exito, pero conviene validar estado real antes de navegar o confirmar.

Ejemplo Login:

1. `POST /auth/login` devuelve `accessToken` y `refreshToken`.
2. El frontend guarda temporalmente ese token.
3. El frontend llama a `GET /auth/me`.
4. Solo navega si `/auth/me` devuelve usuario valido.

Codigo:

```js
const res = await loginRequest({ identifier, password });
persistClientAuthToken(res.token, { remember: rememberMe, user: res.user });
const verifiedUser = await fetchAuthenticatedUser();
persistClientAuthToken(res.token, { remember: rememberMe, user: verifiedUser });
onLogin?.(verifiedUser);
```

Si falla:

```js
catch (err) {
  clearClientAuthSession();
  setError(...);
}
```

Regla:

No navegues antes de tener una respuesta backend suficiente para considerar completada la accion.

## Paso 9: revisa guards, rutas y redirecciones

Con backend real, una cookie vieja no significa sesion valida.

Ejemplo Login:

Archivos revisados:

```text
proxy.js
app/login/page.jsx
src/application/state/uiStore.js
```

Estado correcto:

- `proxy.js` redirige rutas privadas sin cookie hacia `/login`.
- `proxy.js` no redirige `/login` a `/home` solo por existir cookie.
- `app/login/page.jsx` permite abrir `/login` manualmente aunque exista sesion.
- `uiStore.js` no llama a `/auth/me` al abrir `/login` antes de hacer submit.

Regla:

Las rutas publicas deben poder abrirse manualmente. Las rutas privadas pueden usar guard.

## Paso 10: documenta la deuda temporal

Si queda alguna parte simulada porque aun no hay endpoint, anota en:

```text
docs/BACKEND_TODO.md
```

Formato recomendado:

```md
## Dominio

- `ruta/al/archivo.js`
  - Temporal: que simula hoy el frontend.
  - Backend esperado: endpoint y regla que debe cubrirlo.
  - Pendiente: que codigo frontend hay que borrar cuando exista endpoint.
```

Ejemplo:

```md
## Lists

- `src/features/lists/contexts/UserListsContext.jsx`
  - Temporal: crea ids de listas, aplica limites, guarda/elimina news en listas.
  - Backend esperado: endpoints para crear, editar, eliminar y guardar news en listas.
  - Pendiente: backend aplica limites; frontend mantiene solo estado optimista reversible.
```

## Paso 11: escribe pruebas de contrato frontend

Minimo recomendado:

- La funcion llama a la ruta correcta.
- El body enviado respeta el DTO backend.
- Los campos no se normalizan si backend los normaliza.
- Los errores `401/422` no devuelven exito.
- Un `200` con payload incompleto falla.
- Los endpoints publicos no mandan `Authorization`.

Ejemplo Login:

```text
src/interfaces/Login/feature-data/__tests__/login.api.test.js
src/api/__tests__/httpClient.test.js
```

Casos cubiertos:

```text
POST /auth/login envia { identifier, password }
identifier se envia tal como lo escribio el usuario
auth: false evita Authorization viejo
401 rechaza sin devolver sesion
200 sin token/user rechaza como error inesperado
```

## Paso 12: interpreta logs del backend

Cuando frontend y backend estan en origen distinto, veras preflight CORS:

```text
OPTIONS /api/v1/auth/login 200
POST /api/v1/auth/login 401
```

Eso es correcto para credenciales incorrectas.

Flujo correcto con credenciales correctas:

```text
OPTIONS /api/v1/auth/login 200
POST /api/v1/auth/login 200
GET /api/v1/auth/me 200
```

Si aparece `GET /api/v1/auth/me` al abrir `/login` antes de hacer submit, revisar:

```text
src/application/state/uiStore.js
```

Login no debe hidratar sesiones viejas automaticamente.

## Paso 13: adapta refresh token y logout si existen

Si backend expone refresh token, el frontend debe persistir el par de tokens y refrescar el access token cuando caduque.

Contrato usado:

```http
POST /api/v1/auth/refresh
```

```json
{
  "refreshToken": "TOKEN_REFRESH_ACTUAL"
}
```

```json
{
  "accessToken": "NUEVO_ACCESS_TOKEN",
  "refreshToken": "NUEVO_REFRESH_TOKEN",
  "tokenType": "bearer",
  "expiresIn": 900,
  "refreshExpiresIn": 2592000
}
```

Logout:

```http
POST /api/v1/auth/logout
```

```json
{
  "refreshToken": "TOKEN_REFRESH_ACTUAL"
}
```

Archivos:

```text
src/application/auth/authSession.js
src/api/httpClient.js
src/application/auth/authApi.js
```

Responsabilidades:

- `authSession.js` guarda `accessToken`, `refreshToken`, expiraciones y usuario.
- `httpClient.js` si recibe `401` en una request autenticada llama a `/auth/refresh` y reintenta una vez.
- `authApi.js` envia `/auth/logout` con `refreshToken` y limpia la sesion local.

Reglas:

- `/auth/login`, `/auth/refresh` y `/auth/logout` no deben enviar `Authorization` viejo.
- Si refresh falla, limpiar sesion local.
- Si la request reintentada vuelve a fallar, mostrar el error real.
- Si `rememberMe` esta activo, guardar tokens en `localStorage`.
- Si `rememberMe` no esta activo, guardar tokens en `sessionStorage`.

## Checklist final

Antes de dar por terminada una conexion a endpoint real:

- [ ] Tengo metodo, ruta, request y response del endpoint.
- [ ] La llamada no esta en JSX.
- [ ] La llamada usa `httpClient`.
- [ ] La ruta es relativa: `"/auth/login"`, no URL hardcodeada en componente.
- [ ] Si es endpoint publico, usa `{ auth: false }`.
- [ ] Si es endpoint privado, permite `Authorization` por defecto.
- [ ] El frontend no normaliza campos que normaliza backend.
- [ ] El frontend solo valida requerido/longitud/formato simple.
- [ ] Se elimino mock/fallback si el endpoint ya existe.
- [ ] La response se adapta en una funcion de borde.
- [ ] Los errores HTTP no pasan como exito.
- [ ] El exito no navega/confirma antes de tener payload valido.
- [ ] Las rutas publicas siguen siendo accesibles manualmente.
- [ ] Si hay refresh token, `401` refresca access token y reintenta una sola vez.
- [ ] Logout llama al endpoint de backend si hay refresh token.
- [ ] Si queda simulacion temporal, esta en `docs/BACKEND_TODO.md`.
- [ ] Hay tests del caso feliz, errores y payload inesperado.
- [ ] `npm.cmd run build` pasa.

## Señales de que aun hay trabajo de backend en frontend

Mueve o elimina esa logica cuando exista endpoint si ves:

- Validacion real de credenciales.
- Normalizacion de email/handle/identifier.
- Calculo de permisos o roles.
- Generacion de ids definitivos.
- Limites persistentes.
- Conteos oficiales.
- Creacion de relaciones entre entidades.
- Fallback a mock en modo real.

## Patron correcto

```text
UI hook/componente
  -> API/repositorio del dominio
  -> httpClient
  -> backend
  -> adaptador DTO/UI
  -> estado/render/navegacion
```

## Patron incorrecto

```text
UI hook/componente
  -> fetch directo
  -> reglas de negocio locales
  -> permisos locales
  -> ids locales definitivos
  -> fallback mock en modo real
  -> navegacion como si fuera exito
```
