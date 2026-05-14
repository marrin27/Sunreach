# Modelo MongoDB propuesto

Esta carpeta reorganiza los mock data en colecciones orientadas a backend, separadas de la exportacion plana de `docs/mock-data-json`. No modifica la app ni los datos fuente.

## Colecciones

- `profiles`: perfiles raiz. Clave natural de migracion: `handle`.
- `forums`: foros raiz. Clave natural de migracion: `slug`.
- `forumMemberships`: relacion perfil-foro con rol y estado.
- `news`: publicaciones tipo news de perfil o foro mediante `scope.type`.
- `opinions`: opiniones/debates y comunicaciones oficiales de foro mediante `scope.type` y `format`.
- `comments`: comentarios y respuestas normalizados fuera de news/opinions.
- `reactions`: eventos de likes/dislikes/retweets. Vacio porque el mock solo trae contadores.
- `lists` y `listItems`: metadata de listas y relacion lista-contenido.
- `follows`: relaciones de seguimiento disponibles en el mock.
- `notifications`: templates normalizados para el usuario mock.
- `reports`: reportes de moderacion. Vacio porque el mock solo simula respuesta.
- `userSettings`: configuracion inicial minima del usuario mock.

## Identificadores

Los JSON no incluyen `_id` ni `id`. MongoDB generara `_id` al importar. Para poder resolver relaciones durante la migracion se conservan claves naturales:

- `handle` para perfiles.
- `slug` / `forumSlug` para foros.
- `legacyKey` / `targetLegacyKey` / `contentLegacyKey` para mapear contenido importado desde mocks.

En una migracion real, puedes importar primero estas colecciones como staging y despues resolver esas claves a ObjectId con scripts de backend.

## Importacion

Cada archivo es un array JSON compatible con `mongoimport --jsonArray`:

```bash
mongoimport --uri "mongodb://localhost:27017/app_noticias" --collection profiles --file docs/mongodb-model/collections/profiles.json --jsonArray
```
