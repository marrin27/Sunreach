# Modelo MongoDB propuesto

Esta carpeta reorganiza los mock data en colecciones orientadas a backend. No modifica la app ni los datos fuente.

## Identificadores y relaciones

Todos los documentos principales incluyen `_id` MongoDB-compatible de 24 caracteres hexadecimales. Las relaciones estan resueltas con esos `_id`, sin `legacyKey` ni claves auxiliares de staging.

Relaciones principales:

- `feeds.authorId` -> `profiles._id`
- `feeds.container.id` -> `profiles._id` cuando `container.type` es `user`
- `feeds.container.id` -> `forums._id` cuando `container.type` es `forum`
- `feeds.publicId` es el identificador corto estable usado en URL.
- `comments.feedId` -> `feeds._id`
- `comments.authorId` -> `profiles._id`
- `comments.parentComment` -> `comments._id` para respuestas
- `forums.createdByUserId` -> `profiles._id`
- `lists.createdByUserId` -> `profiles._id`
- `forumMemberships.userId` -> `profiles._id`
- `forumMemberships.forumId` -> `forums._id`
- `listItems.listId` -> `lists._id`
- `listItems.feedId` -> `feeds._id`
- `listItems.addedByUserId` -> `profiles._id`
- `follows.followerId` / `follows.followingId` -> `profiles._id`
- `notifications.recipientId` / `notifications.actorId` -> `profiles._id`
- `notifications.source.feedId` -> `feeds._id`
- `notifications.source.commentId` / `notifications.source.replyId` -> `comments._id`
- `reactions.feedId` -> `feeds._id`
- `reactions.userId` -> `profiles._id`
- `reports.feedId` -> `feeds._id`
- `reports.userId` -> `profiles._id`

## Reacciones de feed

`collections/reactions.json` recoge interacciones publicas y reversibles sobre
un feed:

- `kind: "vote"` con `value: 1` representa like.
- `kind: "vote"` con `value: -1` representa dislike.
- `kind: "repost"` con `value: 1` representa repost.

Likes y dislikes son excluyentes porque comparten el mismo documento logico
`(feedId, userId, kind: "vote")`; cambiar de like a dislike debe actualizar
`value`, no crear otro documento.

Reposts son independientes del voto y tambien unicos por usuario/feed:
`(feedId, userId, kind: "repost")`.

Indices recomendados:

```js
db.reactions.createIndex(
  { feedId: 1, userId: 1, kind: 1 },
  { unique: true }
);

db.reactions.createIndex({ feedId: 1, kind: 1 });
db.reactions.createIndex({ userId: 1, kind: 1, createdAt: -1 });
```

Los reportes viven separados en `collections/reports.json` porque pertenecen a
moderacion, no a contadores publicos de engagement.

## Coleccion `feeds`

`collections/feeds.json` sustituye a las colecciones separadas de `news` y
`opinions` para los mocks que simulan MongoDB. Cada documento distingue el tipo
con `type: "news" | "opinion"`.

Reglas del modelo:

- Si `type` es `news`, `visibility.scope` es siempre `global`, `newsData`
  existe y `opinionData` es `null`.
- Si `type` es `opinion`, `visibility.scope` solo puede ser `followers` o
  `forum`, `opinionData` existe y `newsData` es `null`.
- Las opiniones `followers` pertenecen normalmente a `container.type: "user"`.
- Las opiniones `forum` pertenecen a `container.type: "forum"`.
- Las noticias pueden vivir en usuario o foro, pero siguen siendo globales.
- Las `pages` dentro de `newsData` u `opinionData` no son feeds
  independientes: no tienen `publicId`, `authorId` ni `stats` propios. Heredan
  autor, ruta publica y engagement del feed principal.

Contrato de URL:

```text
/u/{profile.handleNormalized}/{news|opinion}/{feed.publicId}
/f/{forum.routeSlug}/{news|opinion}/{feed.publicId}
```

El frontend debe construir estas rutas desde `container`, no desde campos
legacy como `scope` o `forumOnly`.

## Media simulada

Los mocks no apuntan a CDNs externos para imagenes, videos o audios. Cualquier
campo de media (`avatarUrl`, `coverImage`, `bannerUrl`, `attachments.media.url`,
`poster` o preview `image`) usa el servidor multimedia simulado:

```text
http://localhost:8000/simulated-media/{media_type}/{year}/{month}/{media_id}.{extension}
```

Ejemplos validos:

```text
http://localhost:8000/simulated-media/images/2026/05/8f3a2c1e9d4b4a0aa9c8f1e2d3c4b5a6.jpg
http://localhost:8000/simulated-media/videos/2026/05/8f3a2c1e9d4b4a0aa9c8f1e2d3c4b5a6.mp4
http://localhost:8000/simulated-media/audios/2026/05/8f3a2c1e9d4b4a0aa9c8f1e2d3c4b5a6.mp3
```

Los enlaces externos de `attachments.links.url` se mantienen como URLs reales
porque representan fuentes, no ficheros multimedia alojados.

`profiles.avatarColor` no existe en la coleccion Mongo simulada. Si un avatar
no tiene imagen o falla la carga, el color de fallback lo decide la UI, no el
documento de perfil.

## Nota de consistencia

Algunos mocks referencian handles que no estaban en el dataset canonico de perfiles. Para evitar relaciones nulas, se han creado perfiles minimos para esos handles dentro de `profiles.json`. La lista exacta aparece en `metadata.json` como `generatedProfiles`.

## Importacion

Cada archivo es un array JSON compatible con `mongoimport --jsonArray`:

```bash
mongoimport --uri "mongodb://localhost:27017/app_noticias" --collection profiles --file docs/mongodb-model/collections/profiles.json --jsonArray
```
