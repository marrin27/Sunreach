# Auditoría Arquitectónica (actualizada)

¡Sí, y bastante! Hay varias mejoras arquitectónicas claras para reforzar: **una única fuente de verdad, menos repetición, y estructura más predecible**.

## Diagnóstico (alto nivel)

La base ya tiene buenas intenciones arquitectónicas (dominio + repositorios + interfaces), pero ahora mismo conviven varios patrones en paralelo, lo que introduce complejidad accidental.

Se ve en:

- **Scaffolds de layout duplicados** (algunas vistas usan `AppThreeColumnScreen`, otras montan la estructura a mano).
- **Mapeos de navegación replicados** en distintos sitios (`ROUTE_LABEL_TO_PATH`, `resolveSectionFromPath`, `SECTION_TO_DESTINATION`, `NAV_ITEMS`).
- **Reglas de datos buenas a nivel documental**, pero no totalmente blindadas por estructura/validación (hay campos legacy como `time`).

---

## Mejoras concretas recomendadas (priorizadas)

## 1) Unificar de verdad el scaffold de pantallas de 3 columnas

**Problema:** Hoy hay dos formas de montar la misma arquitectura de pantalla.

- Patrón A: `AppThreeColumnScreen` (limpio, declarativo).
- Patrón B: maquetado manual repetido en varias páginas (`layoutStyles.page/layout/contentRegion + threeColumn...`).

**Mejora:** Definir un único patrón obligatorio para vistas de 3 columnas (idealmente `AppThreeColumnScreen`) y dejar excepciones sólo documentadas.

**Beneficio:** Menos divergencias de scroll/sticky/layout y menos mantenimiento por pantalla.

---

## 2) Convertir navegación en una sola fuente de verdad (route contract único)

**Problema:** Hay conocimiento de navegación repartido y duplicado:

- paths (`ROUTE_PATHS`),
- labels→path (`ROUTE_LABEL_TO_PATH`),
- destination→path (`ROUTE_DESTINATION_TO_PATH`),
- label por pathname en `AppLayout`,
- label→destination en sidebar,
- y `NAV_ITEMS` con destination+label+icon.

**Mejora:** Crear un `navigationRegistry` único (id, label, icon, pathBuilder, matchers, permisos, etc.) y derivar el resto desde ahí.

**Beneficio:** Evitar inconsistencias al añadir o renombrar secciones (por ejemplo Foros/Listas/Perfil).

---

## 3) Reforzar gobernanza de schema de datos (contrato ejecutable)

**Problema:** Existen reglas estrictas de modelo (sin `time`, sin duplicar perfiles fuera del dataset), pero en datos canónicos aún aparecen campos legacy (`time`).

**Mejora:** Añadir validación de schema en tests o en capa de repositorio (Zod/Yup/validators propios) para `profiles`, `posts`, `comments`, `lists`, etc.

**Beneficio:** La “fuente de verdad” deja de ser sólo documental y pasa a ser técnica/enforced.

---

## 4) Clarificar ownership de datos por capa (evitar “semi-fuentes”)

**Problema:** Existe un contrato de capas correcto (domain vs repository vs feature-data), pero hay features con datasets locales amplios (ej. Historial, SearchResults), que pueden competir con dominio global o replicar entidades.

**Mejora:** Política simple:

- Si el dato representa entidad global (perfil/post/lista/notificación): `shared/domain` + acceso por `shared/repositories`.
- `feature-data` sólo para configuración visual/UX local no canónica.

**Beneficio:** Menos drift entre pantallas y mejor coherencia de identidad.

---

## 5) Reducir duplicación de contextos “wrapper”

**Problema:** `PostProfileContext`, `OpinionProfileContext` y `ForumProfileContext` repiten prácticamente el mismo patrón sobre `createCascadingActionContext`.

**Mejora:** Factory central declarativa (`createProfileOpenContext("post")`, etc.) o consolidar en un solo contexto semántico con scope.

**Beneficio:** Menos boilerplate y menos puntos de divergencia.

---

## 6) Estandarizar nomenclatura (idioma y sufijos)

**Problema:** Hay mezcla de español/inglés y convenciones coexistiendo:

- carpetas/interfaces en español (Por ejemplo `Foros`, `Listas`, `Siguiendo`),
- rutas en inglés (por ejemplo `/forums`, `/lists`),
- sufijos variados (por ejemplo `.logic.js`, `useXController`, `.helpers.js`, `.page.jsx`).

**Mejora:** Definir convención oficial (p.ej. rutas/ids internos en inglés, labels UI en español, y estructura `Page + controller + selectors + parts` homogénea).

**Beneficio:** Navegación mental más rápida para cualquiera que entre al repo.

---

## 7) Atacar “god files” de dataset/controlador con modularización por dominio

**Problema:** Hay ficheros muy cargados (datasets/controladores), lo que penaliza mantenibilidad.

**Mejora:** Particionar por subdominio (p.ej. `profiles/core`, `profiles/timeline`, `profiles/recommendations`; idem posts/comments/media) y exponer índice único.

**Beneficio:** Cambios más aislados, reviews más pequeños, menos riesgo de regresión.

---

## 8) Revisar coherencia con el “contrato de interfaz en 3 archivos”

Hay una regla de estructura estricta de interfaz en `.jsx + .css + .js`.

En la práctica, algunas vistas se extienden con `parts/`, `logic/`, `contexts/`, etc. (lo cual puede ser correcto por complejidad), pero conviene **documentar explícitamente cuándo se aplica el modo simple y cuándo el modo modular** para no generar ambigüedad en contribuciones nuevas.

---

## Plan de mejora sugerido (sin tocar funcionalidad)

1. **Semana 1:** ADRs cortos para:
   - layout único,
   - navigation registry,
   - ownership de datos.
2. **Semana 2:** contrato de schema ejecutable + tests.
3. **Semana 3:** unificación de scaffolds de pantallas.
4. **Semana 4:** limpieza de nomenclaturas y reducción de wrappers/contextos duplicados.
