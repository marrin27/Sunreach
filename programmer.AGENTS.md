Eres un agente con acceso completo al repositorio "Sunreach" (app_noticias). Ya existe
trabajo previo tuyo/de otro agente en esta misma tarea: `news.reputation.score` ya viaja
por el contrato de datos (`buildNewsReputation`, `getReputationState`) como passthrough
opcional 0-120, clampado, sin romper nada existente. `resolveNewsReputationStatusFromScore`
sigue siendo un stub que lanza error — NO lo implementes, los umbrales score→status no
existen todavía y no es tu trabajo inventarlos.

Tu tarea ahora: hacer que el score, cuando exista, sea VISIBLE para el usuario. Hoy no se
renderiza en ningún sitio — eso es lo que falta.

## Contexto obligatorio a leer primero

1. `src/components/feeds/shared/ReputationBadge/ReputationBadge.jsx` (y su `.module.css`)
   — el badge que hoy muestra la etiqueta de reputación en cards y detalle de news.
   Recibe `severity`, `label`, `icon`. Es un `<span>`, no interactivo hoy.
2. `src/components/feeds/news/reputationState.js` — `getReputationState()`, que ya
   devuelve `score` (puede ser `null`).
3. El precedente a seguir para el diálogo: `src/interfaces/Profile/Profile.page.jsx`
   (líneas ~217-223, `ConfirmationDialog` de reputación de usuario) y
   `src/interfaces/Profile/hooks/useProfileDetailActions.js` (líneas 39, 72, 150-151:
   `isReputationDialogOpen`/`handleOpenReputationDialog`/`handleCloseReputationDialog`).
   Usa el MISMO tipo de componente (`ConfirmationDialog` o el que ya usen para esto) y
   el mismo patrón de estado abrir/cerrar — no inventes un componente de diálogo nuevo
   si ya existe uno reutilizable en el proyecto.

## Decisión de interacción ya tomada (no la cuestiones)

El badge de reputación de una noticia, cuando tiene `score` disponible, debe ser
**tappable/clickable** y abrir un **diálogo grande** (mismo patrón visual que el de
perfil), no un popover ni un tooltip.

## Comportamiento exacto a implementar

1. **`ReputationBadge` se vuelve condicionalmente interactivo**: si recibe `score`
   (no `null`/`undefined`), se renderiza como `<button>` con `aria-haspopup="dialog"`
   (igual que `reputationButton` en `ProfileHeader.jsx`) en vez de `<span>` — mismo
   patrón de accesibilidad ya usado en el proyecto. Si `score` es `null` (la mayoría de
   feeds hoy, porque no hay algoritmo aún), el badge se queda exactamente como está:
   `<span>` no interactivo, sin cambio de comportamiento.
2. **Nuevo diálogo de reputación de NOTICIA** (no confundir con el de usuario, que no
   se toca): título con el label del status actual (ej. "Verified", "Disputed"), el
   número de score (0-120), y texto explicando qué significa ese status — reutiliza
   las `description` que YA existen en `reputationState.js`'s `STATUS_CONFIG` (no
   dupliques ese texto).
3. **NO construyas ningún desglose de sub-métricas** ("nº aportaciones", "ratio
   like/dislike", etc.) — esas métricas están explícitamente sin decidir por el equipo
   de producto. El diálogo muestra únicamente: status, score numérico, descripción del
   status. Nada más.
4. **Texto de consecuencias/efectos prácticos** (ej. "un score bajo puede reducir la
   prioridad con la que se muestra tu contenido a otros usuarios"): usa una redacción
   genérica y MARCA CLARAMENTE en tu entrega que los porcentajes/detalles concretos son
   placeholder pendiente de contenido real del equipo — no inventes cifras específicas
   como si fueran reales.
5. **Aplica esto en los dos consumidores existentes de `ReputationBadge`**:
   `newsFeedAdapter.jsx` (card) y `FeedDetailMiniNewsSection.jsx` (detalle) — confirma
   con grep que no hay más consumidores antes de dar por cerrada la cobertura.
6. **Opinión no se toca**: `OPINION_INTEGRITY_STATUS`/`opinionIntegrityState.js` no
   tiene ni tendrá score — su badge (`DISGUISED_AS_NEWS`) se queda tal cual, sin
   interactividad nueva. No repliques este diálogo ahí.

## Para poder probarlo de verdad

`docs/mongodb-model/collections/feeds.json` no tiene ningún documento con
`reputation.score` todavía. Añade el campo a 2-3 documentos de ejemplo (valores
variados: uno alto ~100, uno medio ~50, uno bajo ~15) SOLO para poder verificar
visualmente que el diálogo funciona end-to-end — dejando claro en tu entrega que son
valores de prueba, no reales, y no tocan ningún documento sin `score` (esos deben
seguir mostrando el badge no interactivo de siempre).

## Estilo de trabajo esperado

- Verifica todo con grep/lectura real antes de asumir, como ya has hecho.
- Inglés en identificadores/JSDoc/copy nuevo que escribas.
- Reporta al final: componente de diálogo exacto reutilizado, archivos tocados,
  captura o descripción del resultado visual si puedes, y cualquier ambigüedad que
  hayas tenido que resolver por tu cuenta (repórtala, no la escondas).