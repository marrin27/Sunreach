# Backend TODO from frontend temporary logic

Este documento lista comportamientos que el frontend mantiene solo de forma temporal mientras no exista endpoint. Cuando el backend exponga el endpoint correspondiente, la logica debe eliminarse del frontend y quedar como llamada a API mas adaptacion DTO/UI.

## Regla global

- El frontend puede validar campos simples para UX: requerido, longitud, formato basico.
- El frontend no debe normalizar valores que el backend ya normaliza, como emails o handles en login.
- El backend debe ser la fuente de verdad para permisos, limites persistentes, ids definitivos, conteos oficiales y reglas de negocio.

## Auth

- `src/interfaces/Login/feature-data/login.api.js`
  - Estado actual: integrado con backend real, sin mock local de credenciales.
  - Backend esperado: `POST /api/v1/auth/login` valida y normaliza `identifier`, valida password y devuelve `accessToken`, `refreshToken`, `tokenType`, `expiresIn`, `refreshExpiresIn`, `user`.
  - Frontend actual: solo valida presencia y longitud minima de password; envia `identifier` sin normalizar y sin `Authorization` previo.
  - Frontend actual: solo navega despues de verificar el token recibido con `GET /api/v1/auth/me`.
  - Frontend actual: refresca access token con `POST /api/v1/auth/refresh` tras un `401` en request autenticada.
  - Frontend actual: revoca sesion con `POST /api/v1/auth/logout` usando `refreshToken`.

- `src/application/auth/authApi.js`
  - Backend esperado: `GET /api/v1/auth/me` devuelve el perfil publico autenticado.
  - Frontend permitido: adaptar `_id` a `id` y guardar snapshot cliente para render inicial.

## Home / News

- `src/interfaces/Home/feature-data/home.api.js`
  - Estado actual: `listNews()` ya esta integrado con `GET /api/v1/feeds?source=users&types=news&limit=50` en modo real.
  - Frontend permitido: adaptar el envelope del feed (`items[].entity`, `author`, `forum`, `entityId`) al contrato UI de news, incluyendo compatibilidad `_id` -> `id`.
  - Frontend actual: en modo real no cae a mock si `/feeds` falla o devuelve un contrato invalido; el error se expone al estado de Home.
- `src/interfaces/Home/hooks/useHomeFeedState.js`
  - Estado actual: la pestana `following` carga `/feeds` con `source=users`; la pestana `forums` carga `/feeds` con `source=forums`.
  - Frontend temporal permitido: el filtro visual por foro dentro de Home se deriva de `items[].forum` porque el contrato actual de `/feeds` no incluye un parametro de filtrado por foro concreto.
  - Backend esperado si se quiere filtrar en servidor: parametro estable para foro, por ejemplo `forumId` o `forum`.
  - Temporal: `createNews()` genera news mock con `id`, `newsedAt`, stats iniciales, attachments y paginas cuando falla o no existe backend.
  - Temporal: `createNewsComment()` genera comentario mock cuando falla o no existe backend.
  - Estado actual: `createNews()` funciona solo en modo mock; en modo real falla explicitamente hasta tener endpoint vigente.
  - Estado actual: `createNewsComment()` funciona solo en modo mock; en modo real falla explicitamente hasta tener endpoint vigente.
  - Backend esperado o contrato a confirmar:
    - Endpoint actual para crear un feed `news` dentro del modelo unificado `feeds`.
    - Endpoint actual para crear comentarios de un feed usando la ruta publica o `feedId`.
  - Regla de migracion: cuando el contrato exacto exista, estas mutaciones deben moverse a `src/features/feeds/repositories/`, usar rutas `/feeds...`, y `Home` solo debe invocarlas como consumidor de dominio.

## Profile

- `src/interfaces/Profile/feature-data/profile.api.js`
  - Estado actual: `fetchProfilePageByUserId()` carga `GET /api/v1/users/{user_id}` y adapta `user` + `recentNews` al perfil UI con `timeline` inicial.
  - Frontend permitido: adaptar `_id` -> `id` y cada envelope de `recentNews` al contrato de feed que ya pintan las cards.
- `src/interfaces/Profile/hooks/useProfileDerivedData.js`
  - Estado actual: usa el endpoint cuando la navegacion trae `?userId=...`; la entrada `Perfil` del sidebar usa el `id` del usuario autenticado guardado por auth y los clicks desde feeds backend conservan el id de `author` para construir esa ruta.
  - Limite actual: perfiles abiertos desde fixtures que solo tienen `id` local/handle no deben llamar `/users/{user_id}` con ese id local.
  - Backend esperado para eliminar ese limite: las fuentes reales que abren perfiles deben devolver `author._id`, o debe existir un endpoint estable de perfil por handle.
  - Pendiente backend: definir endpoint/parametros de paginacion para cargar mas news del perfil cuando `hasMoreNews` sea `true`.

## Forums

- `src/features/forums/repositories/mutations.js`
  - Temporal: decide permisos de admin/moderador, bans, expulsiones, transferencia de admin, altas/bajas, limites y cambios de metadatos.
  - Backend esperado:
    - Endpoints de miembros/roles que validen actor autenticado y jerarquia.
    - Endpoint de join/leave que aplique limites, bans y reemplazo de admin.
    - Endpoint de creacion/edicion de foro que genere id, reglas normalizadas, admin inicial y contadores.
  - Pendiente: al existir endpoints reales, el frontend debe enviar intenciones y renderizar la respuesta, no mutar reglas localmente.

## Lists

- `src/features/lists/contexts/UserListsContext.jsx`
  - Temporal: crea ids de listas, aplica limites, guarda/elimina news en listas, edita y elimina listas en estado cliente.
  - Backend esperado:
    - Endpoints para listar listas del usuario, crear lista, editar lista, eliminar lista, guardar news en lista y quitar news de lista.
    - Backend aplica limites de cantidad de listas y news por lista.
  - Pendiente: mantener estado optimista solo si revierte ante error; la fuente de verdad debe ser la respuesta del backend.

## Repositories with mock fallback

- `src/repositories/shared/apiRepository.js`
  - Estado actual: `resolveApiOrMock` y `mutateApiOrMock` usan mocks solo cuando `NEXT_PUBLIC_API_MODE=mock`.
  - En modo real, los errores del backend se propagan a la UI y no se ocultan con datos mock.
  - Pendiente frontend: eliminar llamadas legacy a endpoints que ya no existan y mover cada API a su dominio/interfaz correspondiente.
