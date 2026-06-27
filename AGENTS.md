# AGENTS.md â€” VersiÃ³n Reestructurada

## 1. Principio General: Consistencia Absoluta

El sistema debe mantener una coherencia total en todos sus elementos visuales y funcionales.  
Cuando una interfaz reutilice un elemento existente:

- Se debe replicar su estilo exactamente como aparece en la interfaz original.  
- No se importa directamente desde otra interfaz.  
- Si el elemento debe convertirse en un componente real, se indicarÃ¡ explÃ­citamente y se trasladarÃ¡ a la carpeta `components/`, donde adquirirÃ¡ su estructura formal.

El objetivo es preservar el comportamiento uniforme de la aplicaciÃ³n en todas sus vistas.

---

## 2. Estructura de las Interfaces

Cada interfaz debe seguir el contrato modular de la seccion 17. Como minimo,
la composicion visual se separa de estilos, logica y acceso a datos:

1. **`{NombreVista}.page.jsx`** - Estructura y renderizado.
2. **`{NombreVista}.module.css`** - Estilos especificos de la interfaz.
3. **`hooks/`** - Estado y coordinacion de la vista.
4. **`feature-data/`** - API, selectors, limites y adaptadores de datos de la vista.

Reglas adicionales:

- Las interfaces que usen las tres columnas deben importar:  
  `src/styles/ThreeColumnLayout.module.css`.
- No se deben superar los lÃ­mites de ancho ni las reglas definidas por dicho layout.
- Las interfaces **no pueden importar elementos desde otras interfaces**.
- Los elementos compartidos se ubican por minimo subarbol comun real segun la
  seccion 19.  
- Los elementos compuestos y reutilizables van en `components/` y mantienen la misma estructura que las interfaces.

---

## 3. TecnologÃ­as Permitidas

- **TailwindCSS**: para estilos simples, utilitarios y de rÃ¡pida aplicaciÃ³n.
- **CSS tradicional**: para composiciones complejas, layouts y casos donde Tailwind no sea suficiente.

---

## 4. Estructura del Proyecto

- `app/`  
  Inicializa la aplicaciÃ³n, muestra la interfaz inicial y gestiona el sistema de rutas.

- `components/`, `features/`, `application/` y carpetas locales de interfaz
  alojan elementos compartidos segun su propietario semantico y su minimo
  subarbol comun real.

- `components/`
  Contiene componentes reutilizables compuestos por elementos mÃ¡s pequeÃ±os.
  Se utilizarÃ¡ esta carpeta Ãºnicamente cuando se confirme que un elemento serÃ¡ reutilizado en distintas interfaces.

- Las interfaces jamÃ¡s deben importarse entre sÃ­.
- La lista de comentarios se construye en `NewsDetailPanel`; `NewsComments` solo se encarga del hilo seleccionado.

## Recordatorios del usuario

* No dejar cÃ³digo legacy inservible ni rutas/contratos duplicados: si algo queda obsoleto, se elimina.
* En la interfaz de Listas no debe haber cabeceras descriptivas con botones antes del grid: se entra directamente al listado.
* Nunca modifiques los lÃ­mites de ancho/espaciado definidos por `ThreeColumnLayout.module.css`; la columna principal debe aprovecharlos sin sobrescribirlos.
* El aside de todas las vistas (excepto Explore) debe mantener los mismos bloques que el resto (buscador, tendencias, fuentes destacadas) y reutilizar sus estilos base.
* En Listas la informaciÃ³n textual (nombre, autor/privacidad, conteo) va fuera del recuadro de previsualizaciÃ³n. No se muestra la descripciÃ³n ni etiquetas de visibilidad en listas ajenas.
* Cuando aÃ±adas nuevas secciones navegables (como Listas) recuerda actualizar el manejador del sidebar de Inicio para que todas las entradas compatibles cambien de vista al hacer clic y se guarde el estado antes de salir.
* La vista detallada de Listas debe ocupar toda la columna principal igual que TrendDetail y se implementa en el componente `ListDetail` con el mismo patrÃ³n de cabecera fija, descripciÃ³n y listado.
* Las listas del overview se maquetan como los news/trend items: sin tarjetas ni bordes decorativos, solo separadores. La miniatura y la informaciÃ³n forman un Ãºnico objetivo interactivo con el efecto hover aplicado al conjunto.
* El TrendPanel de cada interfaz (salvo Explore) debe reutilizar el contenido completo que ya existe en otras vistas; nunca debe quedar vacÃ­o.
* Los datos de prueba que aÃ±adas a nuevas interfaces deben incluir suficientes filas para probar el scroll de esa vista.
* En la interfaz de Listas evita dejar huecos grandes: minimiza los mÃ¡rgenes y separadores para que el main quede aprovechado al mÃ¡ximo.
* La informaciÃ³n textual de cada lista se sitÃºa encima de la miniatura y ambos forman un Ãºnico objetivo interactivo; la miniatura debe ganar altura para mostrar contenido realista.
* El detalle de listas replica el cascarÃ³n de TrendDetail: cabecera fija sin cromados extra, fondo limpio y sin mÃ¡rgenes inesperados.
* En los metadatos de las listas solo se muestran creador, visibilidad (PÃºblica/Privada) y nÃºmero de news, sin prefijos ni chips.
* Los datos simulados deben mezclar news largos y cortos, con y sin imÃ¡genes, para validar el scroll y las miniaturas amplias.
* Las vistas de Listas deben aprovechar toda la columna principal: mÃ¡rgenes y rellenos al mÃ­nimo imprescindible y sin dejar huecos grandes.
* El encabezado del detalle de listas debe permanecer fijo durante el scroll igual que TrendDetail; evita cualquier overflow o padding extra que lo desancle.
* Evita aÃ±adir padding o mÃ¡rgenes horizontales extra en listados principales (news, debates, etc.); replica Ãºnicamente los insets que existan en la vista de referencia.
* No dejar archivos que solo contengan imports salvo que sean `index.js`/barrel exports. Si un archivo no-index queda como puente de imports, se fusiona con su consumidor real o se elimina.
* No crear `src/shared/`. Si algo debe ser compartido, ubicarlo por mÃ­nimo subÃ¡rbol comÃºn real (`components/{familia}`, `features/{dominio}`, `interfaces/{Vista}` o `utils/` solo si es transversal de verdad). Cualquier carpeta `shared/` nueva requiere decisiÃ³n explÃ­cita previa.


---

# 5. Consistencia de Datos del Backend Simulado (Nuevo)

Todo dato usado en cualquier vista debe provenir o estar reflejado en el backend simulado:

- Perfiles reales y Ãºnicos en `profiles.js`
- News siguiendo el modelo global de news (sin createdAt, sin time)
- Comentarios siguiendo el modelo Ãºnico
- Tendencias solo con handles existentes
- Listas solo con creadores reales
- Siguiendo y Sugerencias solo con perfiles existentes

Ninguna vista puede inventar entidades no registradas.

---

# 6. Estructura Ãšnica para Perfiles (Nuevo)

Cada perfil debe contener siempre:

```
id,
displayName,
handle,
initials,
avatarUrl,
avatarColor,
coverImage,
coverAlt,
bio,
location,
website,
joined,
stats: {
  following,
  followers,
  news,
  highlights,
},
highlights,
mutualConnections,
recommendedProfiles,
timeline
```

---

# 7. Estructura Ãšnica para News (Nuevo)

News deben incluir:

```
id,
displayName,
handle,
initials,
avatarUrl,
tone,
text,
newsedAt, // obligatorio
media,
stats: {
  replies,
  retweets,
  likes,
  dislikes,
  views
},
comments,
attachments: {
  media,
  links
}
```

Prohibido: `createdAt`, `time`, `minutesAgo`.

---

# 8. Estructura Ãšnica para Comentarios (Nuevo)

```
id,
displayName,
handle,
initials,
avatarUrl,
text,
newsedAt,
likes,
dislikes,
replies
```

---

# 9. Reglas para Identidades (Nuevo)

- NingÃºn handle puede repetirse.
- NingÃºn perfil puede declararse fuera de `profiles.js`.
- Cualquier dato nuevo debe aÃ±adirse primero al backend simulado.

---

# 10. Reglas Globales de IntegraciÃ³n (Nuevo)

- Cualquier vista que abra un perfil debe cargarlo desde `profiles.js`.
- Explore, Search, Listas, Siguiendo, Historial solo pueden usar perfiles reales.
- Nunca duplicar atributos de perfil dentro de otras vistas.

---

# 11. Reglas de NavegaciÃ³n y Layout (Nuevo)

- Aside presente en todas las vistas excepto Explore.
- TrendPanel siempre con datos reales.
- Tres columnas sin romper lÃ­mites ni paddings estructurales.

---

# 12. Reglas para Datos Mock (Nuevo)

- Suficientes filas para scroll.
- Mezcla de news largos, cortos, con y sin imÃ¡genes.
- ImÃ¡genes realistas.
- Sin identidades inventadas.
- Estructura estricta.

---

# 13. PrevenciÃ³n de Flickering en Tabs y Estado â€œHidratadoâ€

Cuando una vista tenga un estado local (por ejemplo `activeTab`) que se â€œhidrataâ€ desde props o desde estado global (por ejemplo `initialActiveTab`), estÃ¡ prohibido sincronizarlo de forma continua mediante un `useEffect` que invoque `setState` ante cualquier cambio de props. Este patrÃ³n puede provocar alternancia intermitente entre vistas (flickering) debido a bucles de re-render.

## Reglas

- **No mezclar control local y control externo sin guardas.**  
  Si el usuario puede cambiar un tab mediante interacciÃ³n directa, ese estado debe considerarse local y estable. El estado externo solo puede usarse para inicializar o rehidratar cuando cambia el contexto lÃ³gico (por ejemplo, cambio de perfil).

- **Los efectos que llaman a `setState` deben estar acotados por un cambio de identidad.**  
  Identidades vÃ¡lidas incluyen: `normalizedHandle`, `profileId`, `routeKey`.  
  Nunca se debe rehidratar `activeTab` Ãºnicamente porque cambiÃ³ `initialActiveTab`.

- **PatrÃ³n recomendado: rehidrataciÃ³n solo al cambiar de entidad (guard con `ref`).**  
  Para cumplir `react-hooks/exhaustive-deps` sin introducir flickering:
  - Mantener un `prevEntityRef`.
  - Ejecutar `setActiveTab(initialActiveTab ?? "news")` solo si `prevEntityRef.current !== entityId`.
  - Usar dependencias completas en el efecto:  
    ```js
    [entityId, initialActiveTab]
    ```

- **Prohibido:**  
  ```js
  useEffect(() => {
    setActiveTab(initialActiveTab);
  }, [initialActiveTab]);

Cuando una vista tenga un estado local (ej. activeTab) que se â€œhidrataâ€ desde props o desde estado global (ej. initialActiveTab), estÃ¡ prohibido sincronizarlo de forma continua con un useEffect que dispare setState ante cualquier cambio de props. Esto puede provocar alternancia intermitente entre vistas (flickering) por bucles de re-render.

Reglas:

No mezclar control local + control externo sin guardas.
Si el usuario puede cambiar el tab con un click, ese estado debe ser local y estable; el estado externo solo puede inicializarse o rehidratarse cuando cambie el â€œcontextoâ€ (ej. cambiar de perfil).

Los efectos que llaman a setState solo se permiten si estÃ¡n â€œacotadosâ€ por un cambio de identidad.
Ejemplos de identidad: normalizedHandle, profileId, routeKey.
Nunca rehidratar activeTab solo porque cambiÃ³ initialActiveTab.

PatrÃ³n recomendado: rehidratar solo al cambiar de entidad (guard con ref).
Si se necesita cumplir exhaustive-deps sin introducir flicker, se usa un guard:

Mantener un prevIdRef.

Ejecutar setActiveTab(initialActiveTab ?? "news") Ãºnicamente si prevIdRef.current !== entityId.

Dependencias completas en el efecto: [entityId, initialActiveTab].

Prohibido: efecto del tipo
useEffect(() => setActiveTab(initialActiveTab), [initialActiveTab])
cuando el tab tambiÃ©n se cambia desde UI.

React 18 / StrictMode: asumir que los efectos pueden ejecutarse mÃ¡s de una vez en desarrollo.
Los efectos de hidrataciÃ³n deben ser idempotentes o estar protegidos por guardas.

Evitar props â€œinestablesâ€ como trigger de hidrataciÃ³n.
Si una prop puede fluctuar durante renders intermedios (por merge de estado, navegaciÃ³n, o reconstrucciÃ³n de viewState), no debe usarse para resetear estado local.

Objetivo: el tab cambia por interacciÃ³n del usuario sin ser â€œpisadoâ€ por renders intermedios; el reset solo ocurre cuando cambia la entidad (perfil/ruta).

---

# Recordatorio adicional

- No aÃ±adir etiquetas o textos explicativos nuevos a menos que el usuario lo solicite de forma explÃ­cita.
- Toda etiqueta visible en UI (incluyendo headers de modales en modo ediciÃ³n/creaciÃ³n, placeholders, empty states y textos de fallback) debe salir de `src/i18n/locales/*` mediante `t(...)`; no se permite texto hardcodeado en componentes.
- Evitar el uso de estilos de â€œcartaâ€ en modales o composiciones nuevas; mantener superficies lisas y consistentes con el compositor de NewsDetailPanel.
- Al crear compositores (incluidos modales), replica la estructura y comportamiento del compositor de NewsDetailPanel: lÃ­nea separadora pegada al campo, crecimiento automÃ¡tico del textarea y acciones alineadas.
- En notificaciones, el texto principal debe ser automÃ¡tico y genÃ©rico (evento + origen), nunca un resumen interpretativo del contenido.
- Cada notificaciÃ³n navegable debe apuntar a contenido que ya exista en la app (news/comentarios reales); no se inventa contenido nuevo solo para notificaciones.
- Los datos dummy deben ser realistas y variados; si el contenido es largo se muestra solo la primera lÃ­nea con puntos suspensivos, sin recortar el contenido original para â€œque quepaâ€.
- Las notificaciones de suscripciones o menciones no incluyen fotos ni videos del contenido referenciado.

# 14. PrevenciÃ³n de â€œBombeoâ€, Jitter y DesincronizaciÃ³n Visual en Scroll (Nuevo)

El uso incorrecto de propiedades de composiciÃ³n y aislamiento puede provocar **bombeo visual**, **desplazamientos a distinta velocidad** o **jitter** durante el scroll.

Estos fallos:
- No suelen aparecer en estado estÃ¡tico.
- Se manifiestan Ãºnicamente durante el desplazamiento.
- Pueden afectar a botones, acciones, bloques completos o media.
- No dependen del tipo de contenido actual (imagen, vÃ­deo, canvas, blur, etc.).
- Son especialmente peligrosos porque pueden reaparecer al aÃ±adir nuevos tipos de contenido en el futuro.

Por tanto, las siguientes reglas son **preventivas y obligatorias**, independientemente de lo que se renderice hoy.

---

## Principio General

**No fuerces composiciÃ³n ni aislamiento â€œpor prevenciÃ³nâ€.  
El compositor solo debe intervenir cuando es estrictamente necesario y en un Ãºnico nivel.**

Cuantas mÃ¡s capas artificiales se introducen, menos control existe sobre el comportamiento durante el scroll.

---

## Reglas Obligatorias

### âŒ `contain: paint` estÃ¡ prohibido en vistas con scroll

`contain: paint` se considera **alto riesgo** en cualquier vista que tenga desplazamiento vertical u horizontal.

EstÃ¡ prohibido usarlo en:
- Scroll containers (`overflow: auto | scroll`)
- Wrappers cercanos al scroll
- Contenedores que puedan albergar contenido dinÃ¡mico en el futuro
- Vistas con overlays, filtros, efectos o media

Motivo:
`contain: paint` fragmenta el Ã¡rbol de renderizado y puede provocar recalculado de pintura durante el scroll, generando jitter o bombeo.

Alternativas permitidas:
- `contain: layout style` (solo si estÃ¡ justificado)
- No usar `contain` en absoluto

---

### âŒ No forzar composiciÃ³n en elementos interactivos o pequeÃ±os

EstÃ¡ prohibido aplicar:
- `transform: translateZ(0)`
- `will-change`
- `backface-visibility`

a:
- Botones
- Footers
- CTAs
- Acciones de news
- Elementos interactivos dentro de un scroller

Motivo:
Promover sub-elementos crea capas independientes que pueden moverse con timing distinto al resto durante el scroll.

---

### âŒ No promover contenedores grandes â€œpor seguridadâ€

EstÃ¡ prohibido aplicar composiciÃ³n (`transform`, `will-change`) o aislamiento (`contain`) a:
- Columnas principales
- Wrappers de layout
- Contenedores que engloben media + UI + acciones

Motivo:
Promover contenedores grandes provoca:
- Bombeo del news completo
- Jitter en acciones
- Diferencias sub-pixel segÃºn direcciÃ³n o velocidad del scroll

---

### âœ… Si se necesita estabilidad, se promueve **un Ãºnico nivel**

Si existe un problema real de estabilidad durante el scroll:

- Solo **un nivel** puede ser promovido a capa.
- Ese nivel debe ser:
  - El scroll container real, **o**
  - Un wrapper claro y especÃ­fico del contenido problemÃ¡tico

Nunca:
- Varios niveles a la vez
- Padre + hijo
- Wrapper + elemento interno

---

### âŒ Evitar cadenas de aislamiento/composiciÃ³n

EstÃ¡ prohibido crear cadenas del tipo:
- Wrapper con `contain`
- Scroller con `contain`
- Hijo con `transform`

Cada capa adicional aumenta la probabilidad de desincronizaciÃ³n durante el scroll.

---

## DiagnÃ³stico RÃ¡pido

Si se observa cualquiera de estos sÃ­ntomas:
- Un elemento â€œrespiraâ€ o se desplaza al hacer scroll
- Distintos elementos parecen moverse a velocidades diferentes
- El contenido estÃ¡ bien en estÃ¡tico pero falla al desplazarse
- El problema aparece tras aÃ±adir estilos â€œde optimizaciÃ³nâ€

La causa probable es:
- `contain: paint`
- `transform` mal ubicado
- Demasiadas capas compuestas

No es un problema de React, layout ni datos.

---

## Regla de Oro

> **La composiciÃ³n es una herramienta quirÃºrgica, no decorativa.  
> Cada `contain` o `transform` debe tener una razÃ³n tÃ©cnica clara y documentada.**

---

# 15. PrevenciÃ³n de Prop Drilling (Nuevo)

Para evitar regresiones en nuevas vistas/componentes/interfaces, se establece como regla global:

- **Evitar pasar props en cadena** (abuelo â†’ padre â†’ hijo â†’ nieto) cuando el dato o acciÃ³n no sea exclusivo del nivel intermedio.
- Si un dato o handler se consume en mÃºltiples ramas o a mÃ¡s de un nivel de profundidad, moverlo a un **Context/Provider** del minimo subarbol comun real.
- Los componentes intermedios no deben reenviar callbacks que no usan directamente; en su lugar, el consumidor final debe leer desde contexto.
- Mantener **compatibilidad progresiva**: en refactors, permitir fallback por props solo durante transiciÃ³n, priorizando contexto en nuevas implementaciones.
- Al crear nuevas interfaces, definir desde el inicio su capa de estado compartido con Provider local de vista o de dominio si existen acciones transversales.
- Antes de cerrar una tarea, revisar explÃ­citamente rutas largas de props en componentes clave (listas, paneles de detalle, modales y sidebars).

Objetivo: evitar acoplamiento innecesario, simplificar mantenimiento y prevenir reintroducciÃ³n de prop drilling.

---

# 16. Estructura Modular de MÃ³dulos Grandes (Nuevo)

Para mÃ³dulos de gran tamaÃ±o, se define una organizaciÃ³n obligatoria por responsabilidad:

- Los mÃ³dulos grandes deben separarse en subdirectorios `parts/`, agrupando cada parte por dominio o responsabilidad concreta.
- Cada `part` debe usar estilos locales (`Part.module.css`) o, de forma explÃ­cita y justificada, un modulo de estilos situado en su minimo subarbol comun real.
- Queda prohibido importar estilos desde el CSS central de la interfaz hacia `parts`, y tambiÃ©n desde `parts` hacia el CSS central.
- PatrÃ³n de referencia: filosofÃ­a modular tipo `components/modals/FeedComposerModal/parts`.
- Criterio de revisiÃ³n final obligatorio: **sin imports cruzados de CSS central entre `parts`**.

## Nota de seguimiento (refactor Foros)
- En refactors modulares de Foros, eliminar `src/interfaces/Foros/Foros.data.js` cuando ya exista `src/interfaces/Foros/data/index.js` y actualizar todos los imports consumidores a `../Foros/data` o `../data` segÃºn corresponda.

---

# 17. Contrato ArquitectÃ³nico Unificado (Nuevo)

Para evitar inconsistencias estructurales, **todas las interfaces deben seguir un patrÃ³n Ãºnico**:

## Prueba de Localizacion

Antes de crear, mover o mantener codigo relacionado con una responsabilidad,
hay que comprobar esta pregunta:

> "Un desarrollador que solo vea la estructura de directorios, los nombres de
> archivo y el contenido de esos archivos, puede localizar donde anadir,
> modificar o eliminar esta responsabilidad manteniendo el patron del resto?"

Si la respuesta es negativa:

- La ubicacion, el nombre o la frontera de responsabilidad son inconsistentes.
- No se conserva la inconsistencia porque ya exista.
- Se corrige en el cambio actual cuando el alcance es local y seguro.
- Si la correccion exige una migracion amplia, se documenta la deuda y se evita
  extender el patron ambiguo.

Para endpoints:

- Una API consumida solo por una interfaz vive en
  `src/interfaces/{Vista}/feature-data/{vista}.api.js`.
- Una API de dominio consumida por varias vistas vive en `src/features/{dominio}/`
  o en el repositorio de dominio correspondiente.
- Un repositorio generico no debe absorber llamadas especificas de una vista
  solo porque ya trabaje con la misma entidad.

## Naming Consistente

- **Archivo principal:** SIEMPRE `{NombreVista}.page.jsx` (nunca `{NombreVista}Page.jsx`)
- **LÃ³gica:** `hooks/use{NombreVista}Controller.js` (nunca `*.logic.js` suelto en raÃ­z)
- **Datos:** `feature-data/{nombreVista}.*.js` (selectors, api, repository)
- **Componentes internos:** `parts/{Componente}/{Componente}.jsx` (nunca en raÃ­z)

## Estructura Recomendada

```
src/interfaces/{NombreVista}/
â”œâ”€â”€ {NombreVista}.page.jsx          # Componente principal
â”œâ”€â”€ {NombreVista}.module.css
â”œâ”€â”€ index.js
â”œâ”€â”€ hooks/
â”‚   â”œâ”€â”€ index.js                    # Barrel export
â”‚   â”œâ”€â”€ use{NombreVista}Controller.js
â”‚   â”œâ”€â”€ use{NombreVista}State.js
â”‚   â”œâ”€â”€ use{NombreVista}Actions.js
â”‚   â””â”€â”€ ...
â”œâ”€â”€ feature-data/
â”‚   â”œâ”€â”€ index.js
â”‚   â”œâ”€â”€ {nombreVista}.selectors.js
â”‚   â”œâ”€â”€ {nombreVista}.api.js
â”‚   â””â”€â”€ {nombreVista}.repository.js
â””â”€â”€ parts/
    â”œâ”€â”€ {Componente}/
    â”‚   â”œâ”€â”€ {Componente}.jsx
    â”‚   â””â”€â”€ {Componente}.module.css
    â””â”€â”€ ...
```

## Regla de Migraciones

- Fase 1: Unificar naming (`.page.jsx` para todas)
- Fase 2: Mover lÃ³gica dispersa a `hooks/` con barrel exports
- Fase 3: Simplificar wrappers `app/pages/*Route.jsx` (eliminar ceremoniales)
- Fase 4: Linting anti-regresiÃ³n (detectar desviaciones del patrÃ³n)

**Referencia:** Ver `docs/architecture.md` para detalles completos.

---

# 18. Scope en Feeds: Regla ExplÃ­cita (Nuevo)

Para prevenir bugs de navegaciÃ³n en feeds de foros, se establece regla clara en `openFeedEntity.js`:

## DerivaciÃ³n de Scope (Orden de Precedencia)

1. Si `routeContext` explÃ­cito â†’ usar ese
2. **Si `feed.forumOnly === true` â†’ SIEMPRE usar `scope.forum`** (aunque haya handle de autor)
3. Si hay `handle` â†’ usar `scope.handle`
4. Si solo hay `forum` â†’ usar `scope.forum`
5. Si ninguno â†’ sin scope

## Objetivo

Impedir que feeds exclusivos de foro (publicaciones sin autor especÃ­fico, solo en foro)
usen handle de autor como scope, lo que causa rutas **incorrectas** tipo `/@juan-admin/news/123`
en lugar de `/mi-foro-tech/news/123`.

## ValidaciÃ³n

- Code review obligatoria de cambios en `openFeedEntity.js`
- Tests unitarios que validen `deriveRouteContext` con `forumOnly: true`
- En PR: verificar que no se añaden nuevas ramas que rompan esta precedencia

---

# 19. Ubicacion Por Minimo Subarbol Comun (Nuevo)

La ubicacion de archivos debe seguir el principio de **minimo subarbol comun**:

- Si un helper, constante, formatter, hook, config o fragmento de logica solo se usa dentro de un arbol concreto, debe vivir en el nivel mas bajo comun de ese arbol.
- No se debe subir codigo a `utils/`, `shared/`, `features/` o una carpeta superior por comodidad si sus consumidores estan concentrados en `components/feeds`, una interfaz concreta, un modal, un `part` o un dominio especifico.
- Ejemplo: si una utilidad solo se usa dentro de `components/feeds/**`, su sitio natural es `components/feeds/`, no `src/utils/`.
- Ejemplo: si una funcion solo sirve para Listas, debe vivir en `features/lists/` o `interfaces/Lists/` segun sea dominio o UI, no en `utils/`.
- Si algo solo lo usa un componente o modal y sus `parts/hooks`, debe vivir dentro de ese componente o modal.
- Si algo lo usan varias ramas dentro de un mismo dominio, colocarlo en el nivel comun de ese dominio.

Reglas de criterio:

- `utils/` queda reservado para utilidades realmente transversales, usadas por varias areas no relacionadas y sin dependencia semantica de una interfaz, componente o dominio concreto.
- `shared/` solo se usa cuando el elemento es compartido de forma real entre areas y no pertenece semanticamente a una de ellas.
- `features/{dominio}/` contiene reglas, datos, repositorios y helpers de dominio; no debe almacenar configuracion visual de una interfaz o componente salvo que sea parte del contrato del dominio.
- `interfaces/{Vista}/feature-data/` contiene datos, limites, tabs, selectors o formatters propios de esa vista.
- `components/{Componente}/` o `components/{familia}/` contiene helpers de UI, estado local, formatters y constantes usados solo por ese componente/familia.

Antes de mover codigo, revisar los imports reales:

- Si todos los consumidores estan en el mismo subarbol, mover al minimo subarbol comun.
- Si los consumidores pertenecen a areas no relacionadas, mantenerlo compartido o crear un dominio claro.
- Si la clasificacion no es evidente, no mover por mover: documentar la duda o dejarlo estable hasta que exista una decision de dominio.

Objetivo: evitar helpers globales falsos, reducir acoplamiento accidental y mantener cada comportamiento cerca de quien lo posee.

---

# 20. Contrato Frontend/Backend y Responsabilidades Temporales

- El frontend solo puede implementar reglas propias de backend cuando no exista endpoint disponible para esa operacion.
- En cuanto exista endpoint, la regla de negocio, mutacion, generacion de ids, permisos, limites persistentes, conteos oficiales y validaciones de autoridad deben eliminarse del frontend y delegarse al backend.
- Las funciones temporales que simulen comportamiento de backend deben documentarse en `docs/BACKEND_TODO.md`, indicando archivo frontend, comportamiento actual y endpoint/regla esperada.
- El frontend no debe normalizar datos que el backend ya normaliza. En peticiones al backend debe enviar el valor introducido por el usuario, salvo validaciones locales simples y evidentes de formato o UX.
- Permitido en frontend: comprobar campos obligatorios, longitud minima/maxima, formato basico facilmente verificable, estado optimista reversible, adaptacion DTO->modelo UI y normalizacion de compatibilidad como `_id` -> `id`.
- Prohibido en frontend cuando haya backend real: normalizar emails/handles antes de enviarlos, decidir permisos finales, aplicar reglas de negocio persistentes, generar identificadores definitivos, calcular contadores oficiales o crear entidades relacionadas que pertenezcan al dominio del backend.

## Regla critica: usuarios seguidos y feed de Home

- Home no puede convertir "todos los usuarios/perfiles existentes" en "usuarios seguidos".
- Si existe endpoint de seguidos o feed personalizado, la lista de usuarios seguidos debe salir exclusivamente del backend autenticado, por ejemplo `GET /api/v1/users` o `GET /api/v1/feeds?source=users`.
- Los datasets globales de perfiles (`profiles`, `PROFILE_DATASET`, fixtures o mocks completos) solo pueden usarse para hidratar identidad visual de entidades ya recibidas, no para decidir a quien sigue el usuario logueado.
- En `src/interfaces/Home/hooks/useHomeFeedState.js`, el tab "Siguiendo" debe construir `subscriptions` y `timelineNews` a partir de `listFollowingProfiles()` y del feed recibido; nunca a partir de una constante global de mocks como si representara al usuario autenticado.
- En modo real, si falla la carga de usuarios seguidos o del feed personalizado, se muestra error/estado vacio controlado; no se debe hacer fallback a todos los perfiles.
- Antes de tocar Home, Following, feeds o repositorios de perfiles, revisar que ningun cambio sustituye una lista autenticada por `getAllProfiles()`, `PROFILE_DATASET` o cualquier coleccion global.
