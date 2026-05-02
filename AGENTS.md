# AGENTS.md — Versión Reestructurada

## 1. Principio General: Consistencia Absoluta

El sistema debe mantener una coherencia total en todos sus elementos visuales y funcionales.  
Cuando una interfaz reutilice un elemento existente:

- Se debe replicar su estilo exactamente como aparece en la interfaz original.  
- No se importa directamente desde otra interfaz.  
- Si el elemento debe convertirse en un componente real, se indicará explícitamente y se trasladará a la carpeta `components/`, donde adquirirá su estructura formal.

El objetivo es preservar el comportamiento uniforme de la aplicación en todas sus vistas.

---

## 2. Estructura de las Interfaces

Cada interfaz debe dividirse de forma estricta en tres archivos:

1. **`.jsx`** — Estructura y renderizado.
2. **`.css`** — Estilos específicos de la interfaz.
3. **`.js`** — Lógica de datos, llamadas API y datos de prueba.

Reglas adicionales:

- Las interfaces que usen las tres columnas deben importar:  
  `src/styles/ThreeColumnLayout.module.css`.
- No se deben superar los límites de ancho ni las reglas definidas por dicho layout.
- Las interfaces **no pueden importar elementos desde otras interfaces**.
- Los elementos compartidos van en `shared/`.  
- Los elementos compuestos y reutilizables van en `components/` y mantienen la misma estructura que las interfaces.

---

## 3. Tecnologías Permitidas

- **TailwindCSS**: para estilos simples, utilitarios y de rápida aplicación.
- **CSS tradicional**: para composiciones complejas, layouts y casos donde Tailwind no sea suficiente.

---

## 4. Estructura del Proyecto

- `app/`  
  Inicializa la aplicación, muestra la interfaz inicial y gestiona el sistema de rutas.

- `shared/`  
  Almacena elementos reutilizables entre distintas vistas (estilos comunes, hooks, utilities, layouts globales).

- `components/`
  Contiene componentes reutilizables compuestos por elementos más pequeños.
  Se utilizará esta carpeta únicamente cuando se confirme que un elemento será reutilizado en distintas interfaces.

- Las interfaces jamás deben importarse entre sí.
- La lista de comentarios se construye en `NewsDetailPanel`; `NewsComments` solo se encarga del hilo seleccionado.

## Recordatorios del usuario

* No dejar código legacy inservible ni rutas/contratos duplicados: si algo queda obsoleto, se elimina.
* En la interfaz de Listas no debe haber cabeceras descriptivas con botones antes del grid: se entra directamente al listado.
* Nunca modifiques los límites de ancho/espaciado definidos por `ThreeColumnLayout.module.css`; la columna principal debe aprovecharlos sin sobrescribirlos.
* El aside de todas las vistas (excepto Explore) debe mantener los mismos bloques que el resto (buscador, tendencias, fuentes destacadas) y reutilizar sus estilos base.
* En Listas la información textual (nombre, autor/privacidad, conteo) va fuera del recuadro de previsualización. No se muestra la descripción ni etiquetas de visibilidad en listas ajenas.
* Cuando añadas nuevas secciones navegables (como Listas) recuerda actualizar el manejador del sidebar de Inicio para que todas las entradas compatibles cambien de vista al hacer clic y se guarde el estado antes de salir.
* La vista detallada de Listas debe ocupar toda la columna principal igual que TrendDetail y se implementa en el componente `ListDetail` con el mismo patrón de cabecera fija, descripción y listado.
* Las listas del overview se maquetan como los news/trend items: sin tarjetas ni bordes decorativos, solo separadores. La miniatura y la información forman un único objetivo interactivo con el efecto hover aplicado al conjunto.
* El TrendPanel de cada interfaz (salvo Explore) debe reutilizar el contenido completo que ya existe en otras vistas; nunca debe quedar vacío.
* Los datos de prueba que añadas a nuevas interfaces deben incluir suficientes filas para probar el scroll de esa vista.
* En la interfaz de Listas evita dejar huecos grandes: minimiza los márgenes y separadores para que el main quede aprovechado al máximo.
* La información textual de cada lista se sitúa encima de la miniatura y ambos forman un único objetivo interactivo; la miniatura debe ganar altura para mostrar contenido realista.
* El detalle de listas replica el cascarón de TrendDetail: cabecera fija sin cromados extra, fondo limpio y sin márgenes inesperados.
* En los metadatos de las listas solo se muestran creador, visibilidad (Pública/Privada) y número de news, sin prefijos ni chips.
* Los datos simulados deben mezclar news largos y cortos, con y sin imágenes, para validar el scroll y las miniaturas amplias.
* Las vistas de Listas deben aprovechar toda la columna principal: márgenes y rellenos al mínimo imprescindible y sin dejar huecos grandes.
* El encabezado del detalle de listas debe permanecer fijo durante el scroll igual que TrendDetail; evita cualquier overflow o padding extra que lo desancle.
* Evita añadir padding o márgenes horizontales extra en listados principales (news, debates, etc.); replica únicamente los insets que existan en la vista de referencia.
* No dejar archivos que solo contengan imports salvo que sean `index.js`/barrel exports. Si un archivo no-index queda como puente de imports, se fusiona con su consumidor real o se elimina.


---

# 5. Consistencia de Datos del Backend Simulado (Nuevo)

Todo dato usado en cualquier vista debe provenir o estar reflejado en el backend simulado:

- Perfiles reales y únicos en `profiles.js`
- News siguiendo el modelo global de news (sin createdAt, sin time)
- Comentarios siguiendo el modelo único
- Tendencias solo con handles existentes
- Listas solo con creadores reales
- Siguiendo y Sugerencias solo con perfiles existentes

Ninguna vista puede inventar entidades no registradas.

---

# 6. Estructura Única para Perfiles (Nuevo)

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

# 7. Estructura Única para News (Nuevo)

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

# 8. Estructura Única para Comentarios (Nuevo)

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

- Ningún handle puede repetirse.
- Ningún perfil puede declararse fuera de `profiles.js`.
- Cualquier dato nuevo debe añadirse primero al backend simulado.

---

# 10. Reglas Globales de Integración (Nuevo)

- Cualquier vista que abra un perfil debe cargarlo desde `profiles.js`.
- Explore, Search, Listas, Siguiendo, Historial solo pueden usar perfiles reales.
- Nunca duplicar atributos de perfil dentro de otras vistas.

---

# 11. Reglas de Navegación y Layout (Nuevo)

- Aside presente en todas las vistas excepto Explore.
- TrendPanel siempre con datos reales.
- Tres columnas sin romper límites ni paddings estructurales.

---

# 12. Reglas para Datos Mock (Nuevo)

- Suficientes filas para scroll.
- Mezcla de news largos, cortos, con y sin imágenes.
- Imágenes realistas.
- Sin identidades inventadas.
- Estructura estricta.

---

# 13. Prevención de Flickering en Tabs y Estado “Hidratado”

Cuando una vista tenga un estado local (por ejemplo `activeTab`) que se “hidrata” desde props o desde estado global (por ejemplo `initialActiveTab`), está prohibido sincronizarlo de forma continua mediante un `useEffect` que invoque `setState` ante cualquier cambio de props. Este patrón puede provocar alternancia intermitente entre vistas (flickering) debido a bucles de re-render.

## Reglas

- **No mezclar control local y control externo sin guardas.**  
  Si el usuario puede cambiar un tab mediante interacción directa, ese estado debe considerarse local y estable. El estado externo solo puede usarse para inicializar o rehidratar cuando cambia el contexto lógico (por ejemplo, cambio de perfil).

- **Los efectos que llaman a `setState` deben estar acotados por un cambio de identidad.**  
  Identidades válidas incluyen: `normalizedHandle`, `profileId`, `routeKey`.  
  Nunca se debe rehidratar `activeTab` únicamente porque cambió `initialActiveTab`.

- **Patrón recomendado: rehidratación solo al cambiar de entidad (guard con `ref`).**  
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

Cuando una vista tenga un estado local (ej. activeTab) que se “hidrata” desde props o desde estado global (ej. initialActiveTab), está prohibido sincronizarlo de forma continua con un useEffect que dispare setState ante cualquier cambio de props. Esto puede provocar alternancia intermitente entre vistas (flickering) por bucles de re-render.

Reglas:

No mezclar control local + control externo sin guardas.
Si el usuario puede cambiar el tab con un click, ese estado debe ser local y estable; el estado externo solo puede inicializarse o rehidratarse cuando cambie el “contexto” (ej. cambiar de perfil).

Los efectos que llaman a setState solo se permiten si están “acotados” por un cambio de identidad.
Ejemplos de identidad: normalizedHandle, profileId, routeKey.
Nunca rehidratar activeTab solo porque cambió initialActiveTab.

Patrón recomendado: rehidratar solo al cambiar de entidad (guard con ref).
Si se necesita cumplir exhaustive-deps sin introducir flicker, se usa un guard:

Mantener un prevIdRef.

Ejecutar setActiveTab(initialActiveTab ?? "news") únicamente si prevIdRef.current !== entityId.

Dependencias completas en el efecto: [entityId, initialActiveTab].

Prohibido: efecto del tipo
useEffect(() => setActiveTab(initialActiveTab), [initialActiveTab])
cuando el tab también se cambia desde UI.

React 18 / StrictMode: asumir que los efectos pueden ejecutarse más de una vez en desarrollo.
Los efectos de hidratación deben ser idempotentes o estar protegidos por guardas.

Evitar props “inestables” como trigger de hidratación.
Si una prop puede fluctuar durante renders intermedios (por merge de estado, navegación, o reconstrucción de viewState), no debe usarse para resetear estado local.

Objetivo: el tab cambia por interacción del usuario sin ser “pisado” por renders intermedios; el reset solo ocurre cuando cambia la entidad (perfil/ruta).

---

# Recordatorio adicional

- No añadir etiquetas o textos explicativos nuevos a menos que el usuario lo solicite de forma explícita.
- Toda etiqueta visible en UI (incluyendo headers de modales en modo edición/creación, placeholders, empty states y textos de fallback) debe salir de `shared/i18n/locales/*` mediante `t(...)`; no se permite texto hardcodeado en componentes.
- Evitar el uso de estilos de “carta” en modales o composiciones nuevas; mantener superficies lisas y consistentes con el compositor de NewsDetailPanel.
- Al crear compositores (incluidos modales), replica la estructura y comportamiento del compositor de NewsDetailPanel: línea separadora pegada al campo, crecimiento automático del textarea y acciones alineadas.
- En notificaciones, el texto principal debe ser automático y genérico (evento + origen), nunca un resumen interpretativo del contenido.
- Cada notificación navegable debe apuntar a contenido que ya exista en la app (news/comentarios reales); no se inventa contenido nuevo solo para notificaciones.
- Los datos dummy deben ser realistas y variados; si el contenido es largo se muestra solo la primera línea con puntos suspensivos, sin recortar el contenido original para “que quepa”.
- Las notificaciones de suscripciones o menciones no incluyen fotos ni videos del contenido referenciado.

# 14. Prevención de “Bombeo”, Jitter y Desincronización Visual en Scroll (Nuevo)

El uso incorrecto de propiedades de composición y aislamiento puede provocar **bombeo visual**, **desplazamientos a distinta velocidad** o **jitter** durante el scroll.

Estos fallos:
- No suelen aparecer en estado estático.
- Se manifiestan únicamente durante el desplazamiento.
- Pueden afectar a botones, acciones, bloques completos o media.
- No dependen del tipo de contenido actual (imagen, vídeo, canvas, blur, etc.).
- Son especialmente peligrosos porque pueden reaparecer al añadir nuevos tipos de contenido en el futuro.

Por tanto, las siguientes reglas son **preventivas y obligatorias**, independientemente de lo que se renderice hoy.

---

## Principio General

**No fuerces composición ni aislamiento “por prevención”.  
El compositor solo debe intervenir cuando es estrictamente necesario y en un único nivel.**

Cuantas más capas artificiales se introducen, menos control existe sobre el comportamiento durante el scroll.

---

## Reglas Obligatorias

### ❌ `contain: paint` está prohibido en vistas con scroll

`contain: paint` se considera **alto riesgo** en cualquier vista que tenga desplazamiento vertical u horizontal.

Está prohibido usarlo en:
- Scroll containers (`overflow: auto | scroll`)
- Wrappers cercanos al scroll
- Contenedores que puedan albergar contenido dinámico en el futuro
- Vistas con overlays, filtros, efectos o media

Motivo:
`contain: paint` fragmenta el árbol de renderizado y puede provocar recalculado de pintura durante el scroll, generando jitter o bombeo.

Alternativas permitidas:
- `contain: layout style` (solo si está justificado)
- No usar `contain` en absoluto

---

### ❌ No forzar composición en elementos interactivos o pequeños

Está prohibido aplicar:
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

### ❌ No promover contenedores grandes “por seguridad”

Está prohibido aplicar composición (`transform`, `will-change`) o aislamiento (`contain`) a:
- Columnas principales
- Wrappers de layout
- Contenedores que engloben media + UI + acciones

Motivo:
Promover contenedores grandes provoca:
- Bombeo del news completo
- Jitter en acciones
- Diferencias sub-pixel según dirección o velocidad del scroll

---

### ✅ Si se necesita estabilidad, se promueve **un único nivel**

Si existe un problema real de estabilidad durante el scroll:

- Solo **un nivel** puede ser promovido a capa.
- Ese nivel debe ser:
  - El scroll container real, **o**
  - Un wrapper claro y específico del contenido problemático

Nunca:
- Varios niveles a la vez
- Padre + hijo
- Wrapper + elemento interno

---

### ❌ Evitar cadenas de aislamiento/composición

Está prohibido crear cadenas del tipo:
- Wrapper con `contain`
- Scroller con `contain`
- Hijo con `transform`

Cada capa adicional aumenta la probabilidad de desincronización durante el scroll.

---

## Diagnóstico Rápido

Si se observa cualquiera de estos síntomas:
- Un elemento “respira” o se desplaza al hacer scroll
- Distintos elementos parecen moverse a velocidades diferentes
- El contenido está bien en estático pero falla al desplazarse
- El problema aparece tras añadir estilos “de optimización”

La causa probable es:
- `contain: paint`
- `transform` mal ubicado
- Demasiadas capas compuestas

No es un problema de React, layout ni datos.

---

## Regla de Oro

> **La composición es una herramienta quirúrgica, no decorativa.  
> Cada `contain` o `transform` debe tener una razón técnica clara y documentada.**

---

# 15. Prevención de Prop Drilling (Nuevo)

Para evitar regresiones en nuevas vistas/componentes/interfaces, se establece como regla global:

- **Evitar pasar props en cadena** (abuelo → padre → hijo → nieto) cuando el dato o acción no sea exclusivo del nivel intermedio.
- Si un dato o handler se consume en múltiples ramas o a más de un nivel de profundidad, moverlo a **Context/Provider** en `shared/contexts`.
- Los componentes intermedios no deben reenviar callbacks que no usan directamente; en su lugar, el consumidor final debe leer desde contexto.
- Mantener **compatibilidad progresiva**: en refactors, permitir fallback por props solo durante transición, priorizando contexto en nuevas implementaciones.
- Al crear nuevas interfaces, definir desde el inicio su capa de estado compartido con Provider local de vista (o contexto compartido en `shared/`) si existen acciones transversales.
- Antes de cerrar una tarea, revisar explícitamente rutas largas de props en componentes clave (listas, paneles de detalle, modales y sidebars).

Objetivo: evitar acoplamiento innecesario, simplificar mantenimiento y prevenir reintroducción de prop drilling.

---

# 16. Estructura Modular de Módulos Grandes (Nuevo)

Para módulos de gran tamaño, se define una organización obligatoria por responsabilidad:

- Los módulos grandes deben separarse en subdirectorios `parts/`, agrupando cada parte por dominio o responsabilidad concreta.
- Cada `part` debe usar estilos locales (`Part.module.css`) o, de forma explícita y justificada, un módulo compartido en `shared/`.
- Queda prohibido importar estilos desde el CSS central de la interfaz hacia `parts`, y también desde `parts` hacia el CSS central.
- Patrón de referencia: filosofía modular tipo `components/modals/NewsComposerModal/parts`.
- Criterio de revisión final obligatorio: **sin imports cruzados de CSS central entre `parts`**.

## Nota de seguimiento (refactor Foros)
- En refactors modulares de Foros, eliminar `src/interfaces/Foros/Foros.data.js` cuando ya exista `src/interfaces/Foros/data/index.js` y actualizar todos los imports consumidores a `../Foros/data` o `../data` según corresponda.

---

# 17. Contrato Arquitectónico Unificado (Nuevo)

Para evitar inconsistencias estructurales, **todas las interfaces deben seguir un patrón único**:

## Naming Consistente

- **Archivo principal:** SIEMPRE `{NombreVista}.page.jsx` (nunca `{NombreVista}Page.jsx`)
- **Lógica:** `logic/use{NombreVista}Controller.js` (nunca `*.logic.js` suelto en raíz)
- **Datos:** `feature-data/{nombreVista}.*.js` (selectors, api, repository)
- **Componentes internos:** `parts/{Componente}/{Componente}.jsx` (nunca en raíz)

## Estructura Recomendada

```
src/interfaces/{NombreVista}/
├── {NombreVista}.page.jsx          # Componente principal
├── {NombreVista}.module.css
├── index.js
├── logic/
│   ├── index.js                    # Barrel export
│   ├── use{NombreVista}Controller.js
│   ├── use{NombreVista}State.js
│   ├── use{NombreVista}Actions.js
│   └── ...
├── feature-data/
│   ├── index.js
│   ├── {nombreVista}.selectors.js
│   ├── {nombreVista}.api.js
│   └── {nombreVista}.repository.js
└── parts/
    ├── {Componente}/
    │   ├── {Componente}.jsx
    │   └── {Componente}.module.css
    └── ...
```

## Regla de Migraciones

- Fase 1: Unificar naming (`.page.jsx` para todas)
- Fase 2: Mover lógica dispersa a `logic/` con barrel exports
- Fase 3: Simplificar wrappers `app/pages/*Route.jsx` (eliminar ceremoniales)
- Fase 4: Linting anti-regresión (detectar desviaciones del patrón)

**Referencia:** Ver `docs/ARCHITECTURE_CONTRACT.md` para detalles completos.

---

# 18. Scope en Feeds: Regla Explícita (Nuevo)

Para prevenir bugs de navegación en feeds de foros, se establece regla clara en `openFeedEntity.js`:

## Derivación de Scope (Orden de Precedencia)

1. Si `routeContext` explícito → usar ese
2. **Si `feed.forumOnly === true` → SIEMPRE usar `scope.forum`** (aunque haya handle de autor)
3. Si hay `handle` → usar `scope.handle`
4. Si solo hay `forum` → usar `scope.forum`
5. Si ninguno → sin scope

## Objetivo

Impedir que feeds exclusivos de foro (publicaciones sin autor específico, solo en foro)
usen handle de autor como scope, lo que causa rutas **incorrectas** tipo `/@juan-admin/news/123`
en lugar de `/mi-foro-tech/news/123`.

## Validación

- Code review obligatoria de cambios en `openFeedEntity.js`
- Tests unitarios que validen `deriveRouteContext` con `forumOnly: true`
- En PR: verificar que no se añaden nuevas ramas que rompan esta precedencia
