# Sistema PostMedia: especificación funcional y técnica (estado actual)

Este documento describe **cómo está implementado hoy** el sistema de multimedia en posts: desde el render inline dentro de cada `Post`, hasta el visor ampliado (`PostMediaViewer`) y la sincronización con el mini `PostDetailPanel` lateral.

---

## 1) Mapa general del sistema

El flujo principal se reparte en tres capas:

1. **`Post`**
   - Normaliza el contenido multimedia del post (imagen/video principal + adjuntos).
   - Renderiza hasta 4 piezas inline en el feed.
   - Construye una colección ampliada (`sharedMediaItems`) que también incluye media de `pages`.
   - Abre el visor y controla índice activo, estado de reproducción y toggle de comentarios.

2. **`PostMediaViewer`**
   - Muestra el media activo a pantalla completa (imagen o video).
   - Enseña contador `actual / total`.
   - Permite navegar anterior/siguiente por teclado y botones.
   - Expone una columna lateral opcional con detalle/comentarios del post (mini panel).

3. **`PostDetailPanel` en modo compacto + mini header**
   - Se monta dentro del visor cuando `showComments` está activo.
   - Renderiza una versión mini del post (cabecera + texto + grid media + acciones).
   - Dispara `onMediaSelect` para saltar entre medios desde el panel.
   - Resalta y autoenfoca el bloque (post o página) asociado al media actualmente activo.

---

## 2) Normalización de media en `Post`

### 2.1 Fuentes de datos que consume

`Post` toma media desde:

- `post.media` (objeto o string URL) como pieza principal.
- `post.attachments.media` como colección adicional.
- `post.pages[]` y `page.attachments.media` para la navegación global del viewer.

### 2.2 Forma normalizada de cada media item

Cada item termina con metadatos consistentes para render y navegación:

- `id`
- `url`
- `alt`
- `type` (`image` o `video`)
- `poster`
- `aspectRatio`
- `objectFit`
- `origin` (`post` o `page`)
- `pageId`
- `pageIndex`
- `localIndex`

La lista base del post se arma en `mediaItems`; la lista extendida para el viewer se arma en `sharedMediaItems` (post + páginas).

---

## 3) Render multimedia inline en el post

### 3.1 Límite visual en feed

Aunque `mediaItems` pueda contener más elementos, el feed renderiza:

- `visibleMediaItems = mediaItems.slice(0, 4)`.

Con esto se mantiene un grid consistente sin crecer indefinidamente.

### 3.2 Modos de presentación

- **1 item**:
  - Si es video: `PostVideoPlayer` inline.
  - Si es imagen: botón con `img` para abrir ampliado.
- **2–4 items**:
  - Grid con layout condicional por conteo.
  - Cada celda decide entre video (`PostVideoPlayer`) o imagen (`button + img`).

### 3.3 Estado de reproducción persistente por item

`Post` guarda `mediaPlaybackState` por `mediaId`:

- `time`
- `isPlaying`

Este estado se actualiza desde callbacks de `PostVideoPlayer` y se reutiliza al reabrir/volver a un media concreto (inline y visor).

---

## 4) Apertura y navegación del visor

### 4.1 Apertura desde inline

`handleMediaClick` en `Post`:

1. Para propagación del click al artículo.
2. Desactiva comentarios del visor (`setShowViewerComments(false)`).
3. Si existe `onMediaSelect` externo, delega (modo controlado).
4. Si no, busca el índice real dentro de `sharedMediaItems` y abre viewer local (`setIsMediaViewerOpen(true)`).

### 4.2 Navegación circular

`handleNavigateMedia(direction)` usa módulo para wrap-around:

- `(current + direction + total) % total`

Resultado:

- Flecha derecha en el último -> vuelve al primero.
- Flecha izquierda en el primero -> salta al último.

### 4.3 Selector por id/url desde panel lateral

`handleSelectViewerMedia({ mediaId, mediaUrl })` permite que el mini panel fuerce el índice activo buscando primero por `id` y, como fallback, por `url`.

---

## 5) `PostMediaViewer`: comportamiento completo

### 5.1 Cálculo de índice y total

- Normaliza índice con `normalizeIndex` para evitar desbordes.
- `aggregatedTotal` usa `totalMediaCount` si llega válido; si no, usa `mediaItems.length`.

Esto desacopla el contador mostrado de la fuente exacta de items.

### 5.2 Contador visual

Se muestra solo si:

- `allowNavigation === true`
- y `aggregatedTotal > 1`

Formato: `currentIndex + 1 / aggregatedTotal`.

Cuando la columna de comentarios está visible, el contador se desplaza horizontalmente para no solaparse.

### 5.3 Navegación por teclado

Dentro del overlay:

- `Escape` -> cerrar
- `ArrowLeft` -> anterior (si navegación habilitada)
- `ArrowRight` -> siguiente (si navegación habilitada)

Si el item activo es video:

- `Space` -> play/pause (si terminó, reinicia en 0)
- `J` -> retrocede 5s
- `L` -> adelanta 5s

### 5.4 Bloqueo de scroll de fondo

Al montar el viewer:

- guarda overflow previo de `document.body`
- fuerza `overflow: hidden`
- restaura al desmontar

### 5.5 Video en modo viewer

Para video usa `PostVideoPlayer` con:

- `variant="viewer"`
- `initialTime` y `shouldPlay` desde `mediaPlaybackState`
- sincronización bidireccional por callbacks (`onTimeSync`, `onPlayStateChange`)

---

## 6) Mini PostDetailPanel dentro del viewer

Cuando `showComments` está activo, el viewer monta un `aside` con `PostDetailPanel` compacto:

- `hideHeader`
- `useMiniPostHeader`
- `variant="compact"`
- `postComponentProps: { showMedia: false, showActions: true, postActionsLayout: "horizontal" }`
- `onMediaSelect` para saltos de media
- `activeMediaState` para resaltar/scroll del bloque activo

### 6.1 ¿Qué es el “mini post header”?

`renderMiniHeader` genera un bloque reducido del post/página con:

- Avatar clicable + identidad (`displayName`, `@handle`)
- Fila secundaria (reputación, etiqueta de página)
- Texto del post
- Grid de media mini (1–4)
- Timestamp absoluto
- Acciones del post (cuando aplica)

### 6.2 Grid multimedia mini

`renderMiniMediaGrid`:

- 1 item: frame único (video con `PostVideoPlayer` inline o imagen botón)
- 2–4 items: grid por conteo (`miniMediaGridCountX`)
- Cada media puede disparar `onMediaSelect({ mediaId, mediaUrl })`

### 6.3 Sincronización visual con el media activo

`PostMediaViewer` deriva `activeMediaState` del `currentItem`:

- `origin` (`post` / `page`)
- `pageId` / `pageIndex`
- `localIndex`
- `mediaIndex`

`PostDetailPanel` transforma eso a `activeMediaKey` y:

1. Marca `postDetailItem` activo (`activeMediaItem`).
2. Guarda ref del item activo.
3. Si no está totalmente visible en el scroller del panel, ejecuta `scrollIntoView({ behavior: "smooth", block: "nearest" })`.

Resultado: cuando cambias de media en el visor, el mini panel se autoalinea con el bloque correspondiente (post raíz o página concreta).

---

## 7) Sistema de conteo multimedia (qué cuenta y dónde)

Hay **dos niveles de conteo**:

1. **Conteo de render inline en card**
   - Visualiza máximo 4 (`visibleMediaItems`).
   - Es un límite de UI, no el total navegable.

2. **Conteo del viewer**
   - Usa `sharedMediaItems.length` (post + páginas) pasado como `totalMediaCount`.
   - El contador del overlay muestra ese total agregado.

Esto permite que el usuario vea un subset en feed, pero navegue el conjunto multimedia completo en ampliado.

---

## 8) Integración en otros componentes

El mismo `PostMediaViewer` se reutiliza fuera de `Post`:

- `OpinionCard` lo usa con `DetailPanelComponent={OpinionDetailPanel}` y mantiene el mismo patrón de índice, contador, reproducción y navegación.

El diseño del viewer es por tanto agnóstico al tipo de detalle lateral, siempre que reciba props compatibles (`onSelectMedia`, `activeMediaState`, etc.).

---

## 9) Comportamientos UX importantes

- El viewer abre sin fuga de scroll al fondo.
- Navegación circular evita estados “muertos”.
- El contador siempre refleja el índice normalizado.
- La reproducción de video conserva progreso por item entre saltos.
- El panel lateral puede abrirse/cerrarse sin salir del viewer.
- El mini panel no renderiza el `Post` grande: evita sangrías y mantiene densidad visual en columna estrecha.

---

## 10) Consideraciones y límites actuales

- En `PostComments`, el media de comentarios se renderiza embebido (imagen/video) y se limita a 4 items por comentario; no abre `PostMediaViewer` desde ahí.
- El viewer depende de que cada media tenga `id` o `url` estable para sincronización robusta.
- El sistema acepta mezcla de media en post principal y páginas, con origen etiquetado para navegación contextual.

---

## 11) Resumen de responsabilidades (rápido)

- **`Post`**: prepara media + abre/controla viewer + estado local de navegación/playback.
- **`PostMediaViewer`**: overlay, contador, teclas, nav, render del media activo, columna lateral opcional.
- **`PostDetailPanel` mini**: contexto del contenido, selector visual secundario y sincronizado.
- **`PostVideoPlayer`**: reproducción, controles, sincronización temporal y modo viewer/inline.

Con esta arquitectura, el sistema de postmedia mantiene consistencia entre feed, ampliado y detalle contextual, sin perder estado de reproducción ni contexto de qué elemento multimedia pertenece al post raíz o a una página derivada.