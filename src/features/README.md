# src/features

`features` contiene dominios de producto compartidos por mas de una interfaz o por la capa de aplicacion.

Una feature no es una pantalla. Una pantalla vive en `src/interfaces/{Vista}`. Una feature vive aqui cuando sus reglas, datos derivados o acciones se consumen desde varios sitios, por ejemplo una interfaz, rutas Next, navegacion global, feeds o componentes transversales.

## Criterio de ubicacion

- Usar `src/features/{dominio}` cuando el comportamiento pertenece a un dominio de producto y tiene consumidores fuera de una sola interfaz.
- Usar `src/interfaces/{Vista}/feature-data` cuando el contrato pertenece solo a
  una vista: tabs, limites, orden visual, opciones de UI, selectores locales o
  llamadas API que inicializan/mutan solo esa interfaz.
- Usar `src/repositories/{entidad}` para entidades canonicas globales del backend simulado: perfiles, news, opiniones y contratos compartidos de hidratacion/normalizacion.
- No mover codigo a `features` solo por comodidad. Si todos los consumidores estan dentro de una interfaz, debe quedarse dentro de esa interfaz.

## Relacion con repositories

`src/repositories` es la frontera global de entidades canonicas. `src/features/{dominio}/repositories` es la frontera de datos de una feature concreta cuando esa feature no encaja como entidad global pura o necesita ensamblar varias fuentes.

Ejemplo: `features/forums/repositories` vive aqui porque Foros lo consumen `interfaces/Forums`, Home, rutas Next, navegacion global y resolucion de feeds. Si estuviera dentro de `interfaces/Forums`, Home y routing dependerian de una pantalla.

## Regla de import

Los consumidores externos deben importar desde el barrel publico del dominio, por ejemplo:

```js
import { getForoByRouteOrId } from "@/features/forums/repositories";
```

Evitar imports a modulos internos como `selectors.js`, `mutations.js` o `seed.js` desde fuera del dominio salvo que exista una razon tecnica concreta.
