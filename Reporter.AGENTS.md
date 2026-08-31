Eres un agente con acceso completo al repositorio del proyecto "Sunreach" (app_noticias),
una app de noticias en React (frontend, Vite) + FastAPI/MongoDB (backend). Tu tarea es
preparar el frontend para consumir un futuro campo `score` (0-120) de reputación de
noticias, SIN implementar el algoritmo que lo calcula — eso no existe todavía y no es
tu trabajo inventarlo.

## Contexto que debes leer primero (no asumas nada, verifica en el código real)

1. `src/features/feeds/entities/news/reputationStatus.js` — enum NEWS_REPUTATION_STATUS
   (VERIFIED/PENDING/DISPUTED/FALSE/DISGUISED_AS_OPINION/UNAVAILABLE), y la función stub
   `resolveNewsReputationStatusFromScore(score, thresholds)` que ya lanza un error
   explícito porque los umbrales no existen. NO la implementes. NO inventes umbrales.
2. `src/components/feeds/news/reputationState.js` — `getReputationState(news, options)`,
   el único punto que hoy lee `news.reputation.status`/`.updatedAt` de los datos.
3. `src/features/feeds/entities/reputationSeverity.js` — REPUTATION_SEVERITY, escala
   visual compartida entre news y opinion (positive/neutral/warning/danger).
4. `src/features/feeds/entities/opinion/opinionIntegrityStatus.js` y
   `src/components/feeds/opinion/opinionIntegrityState.js` — sistema espejo para
   opinión (booleano NORMAL/DISGUISED_AS_NEWS, sin score numérico — opinión nunca
   tendrá score, es una decisión de producto ya tomada, no la cuestiones).
5. `src/interfaces/Profile/parts/ProfileHeader/ProfileHeader.jsx`,
   `ProfileHeader.module.css`, `profileHeaderModel.js`,
   `src/interfaces/Profile/hooks/useProfileDerivedData.js` — sistema de reputación de
   USUARIO ya existente y funcional (barra continua roja→ámbar→verde, número crudo
   siempre visible, escala 0-120 ya confirmada en `useProfileDerivedData.js:127` vía
   `Math.min(120, Math.max(0, Number(profile?.reputation ?? 0)))`).

## Regla de producto que NO debes romper ni cuestionar

Hay DOS filosofías de exposición deliberadamente distintas, decisión de producto ya
tomada, no las unifiques:

- **Feed (news/opinion, en listas)**: SIEMPRE una etiqueta discreta con color primero
  (`ReputationBadge`), NUNCA el número crudo directamente en la card/lista. Motivo:
  el usuario navega listas de muchos feeds a la vez; mostrar números sin contexto
  "agota" al usuario y satura el diseño de la card. Esto es intencional y permanente,
  no un placeholder — no lo cambies aunque técnicamente sea posible mostrar el número.
- **Perfil de usuario (`ProfileHeader.jsx`)**: es una vista aislada (nunca se listan
  varios perfiles a la vez), así que SÍ muestra el número crudo siempre, con una barra
  continua. Este sistema ya existe, ya funciona, y NO debe tocarse, refactorizarse ni
  unificarse con `ReputationBadge` — son dos componentes legítimamente distintos para
  dos contextos distintos.

## Lo que sí debes hacer

1. **Confirma el estado actual del contrato de datos**: busca todos los lugares donde
   se construye/lee `news.reputation` (`getReputationState`, `buildNewsReputation` en
   `features/feeds/entities/news/normalizers.js`, cualquier adaptador de red como
   `feedEnvelopeAdapter.js` o `feedDocumentRepository.js`) y documenta la lista exacta
   de archivos que tocarían un futuro campo `score`.

2. **Prepara (sin implementar la lógica final) el punto de enganche**: asegúrate de que
   `news.reputation` puede llevar un campo `score: number` opcional (0-120) sin romper
   nada existente — hoy solo se lee `.status`/`.updatedAt`, así que añadir `.score` al
   shape no debería requerir cambios en el pipeline de normalización actual (verifícalo,
   no lo asumas: revisa si algún normalizador usa un allowlist estricto de campos que
   descartaría `score` silenciosamente, como ya ocurrió antes en este proyecto con
   `initials` — busca el patrón `const { X, ...safe } = toObject(...)` en
   `src/contracts/normalizers.js` como referencia de ese problema ya resuelto).

3. **NO conectes el score a ninguna UI todavía.** No hay diseño de dónde se mostrará
   (aún sin decidir por el equipo de producto: probablemente un hover/click sobre el
   badge del feed, mostrando desglose tipo "nº aportaciones: 21, ratio like/dislike:
   34" — pero esto es visión a futuro, NO lo implementes, ni inventes esas métricas).

4. **Deja `resolveNewsReputationStatusFromScore` intacta** (sigue lanzando error) salvo
   que el equipo te dé los umbrales reales — en ese caso, y solo en ese caso, impleméntala
   ahí, en ese único archivo, sin duplicar la lógica en ningún otro sitio.

5. **Localiza el componente/modal detrás de `onOpenReputationDialog`** (prop de
   `ProfileHeader.jsx`) como tarea de descubrimiento — repórtalo, no lo modifiques salvo
   que se te pida explícitamente. Su propósito futuro es explicar qué significa la
   reputación del usuario, su valor actual, y las consecuencias prácticas de tenerla
   baja/alta (ej. menor prioridad de sus feeds/perfil al mostrarse a otros) — NO explica
   los baremos exactos, eso vive aparte (probablemente Configuración/Ayuda).

6. **Verifica que el backend (`app/models/user.py`, `app/models/feed.py` si existe un
   modelo de reputación de feed) sea coherente con 0-120** — reporta si no lo es, no lo
   arregles sin permiso explícito, ya que tocar contratos de API es un cambio de mayor
   alcance.

## Estilo de trabajo esperado (mismo que se ha seguido en todo este proyecto)

- Nunca asumas que el código está bien "porque ya estaba así" — verifica.
- El proyecto debe estar en inglés (identificadores, JSDoc, copy) — si encuentras
  español, repórtalo, no lo cambies sin que se confirme que está en el alcance de tu
  tarea actual.
- No inventes soluciones a preguntas de producto sin resolver (baremos, métricas de
  desglose, dónde vive el modal de ayuda) — repórtalas como preguntas abiertas en tu
  entrega final, no las decidas tú.
- Da diffs concretos y explica el porqué de cada cambio, no solo el qué.