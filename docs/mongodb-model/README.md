# Modelo MongoDB propuesto

Esta carpeta reorganiza los mock data en colecciones orientadas a backend. No modifica la app ni los datos fuente.

## Identificadores y relaciones

Todos los documentos principales incluyen `_id` MongoDB-compatible de 24 caracteres hexadecimales. Las relaciones estan resueltas con esos `_id`, sin `legacyKey` ni claves auxiliares de staging.

Relaciones principales:

- `news.author` -> `profiles._id`
- `news.scope.forum` -> `forums._id` cuando aplica
- `opinions.author` -> `profiles._id`
- `opinions.scope.forum` -> `forums._id` cuando aplica
- `comments.target` -> `news._id` u `opinions._id` segun `targetType`
- `comments.parentComment` -> `comments._id` para respuestas
- `forumMemberships.profile` -> `profiles._id`
- `forumMemberships.forum` -> `forums._id`
- `listItems.list` -> `lists._id`
- `listItems.content` -> `news._id` u `opinions._id`
- `follows.follower` / `follows.following` -> `profiles._id`
- `notifications.recipient` / `notifications.actor` -> `profiles._id`
- `reactions.postId` -> `news._id` u `opinions._id` segun `targetType`
- `reactions.userId` -> `profiles._id`
- `reports.postId` -> `news._id` u `opinions._id` segun `targetType`
- `reports.userId` -> `profiles._id`

## Reacciones de feed

`collections/reactions.json` recoge interacciones publicas y reversibles sobre
un feed:

- `kind: "vote"` con `value: 1` representa like.
- `kind: "vote"` con `value: -1` representa dislike.
- `kind: "repost"` con `value: 1` representa repost.

Likes y dislikes son excluyentes porque comparten el mismo documento logico
`(targetType, postId, userId, kind: "vote")`; cambiar de like a dislike debe
actualizar `value`, no crear otro documento.

Reposts son independientes del voto y tambien unicos por usuario/feed:
`(targetType, postId, userId, kind: "repost")`.

Indices recomendados:

```js
db.reactions.createIndex(
  { targetType: 1, postId: 1, userId: 1, kind: 1 },
  { unique: true }
);

db.reactions.createIndex({ targetType: 1, postId: 1, kind: 1 });
db.reactions.createIndex({ userId: 1, kind: 1, createdAt: -1 });
```

Los reportes viven separados en `collections/reports.json` porque pertenecen a
moderacion, no a contadores publicos de engagement.

## Nota de consistencia

Algunos mocks referencian handles que no estaban en el dataset canonico de perfiles. Para evitar relaciones nulas, se han creado perfiles minimos para esos handles dentro de `profiles.json`. La lista exacta aparece en `metadata.json` como `generatedProfiles`.

## Importacion

Cada archivo es un array JSON compatible con `mongoimport --jsonArray`:

```bash
mongoimport --uri "mongodb://localhost:27017/app_noticias" --collection profiles --file docs/mongodb-model/collections/profiles.json --jsonArray
```
