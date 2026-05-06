# features/forums/repositories

Repositorio publico del dominio Foros.

Esta carpeta no vive dentro de `interfaces/Forums` porque Foros no es solo una pantalla. Sus datos y acciones se usan tambien desde Home, rutas Next, navegacion global y resolucion de entidades de feed.

Los consumidores externos deben importar desde `@/features/forums/repositories`. Los archivos internos (`selectors.js`, `mutations.js`, `content.js`, `seed.js`, `helpers.js`, `homeFeed.js`) son detalles de implementacion del repositorio.

