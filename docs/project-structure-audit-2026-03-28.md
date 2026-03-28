# Auditoría de estructura y consistencia (2026-03-28)

## Alcance

Esta auditoría revisa **solo estructura y organización** (sin cambios funcionales), con foco en:

- responsabilidades por carpeta;
- duplicación de código;
- archivos ociosos/ceremoniales;
- consistencia de patrones entre vistas;
- adherencia práctica a “single source of truth” y “DRY”.

## Metodología (comandos ejecutados)

- `find . -maxdepth 3 -type d | sed 's#^./##' | head -n 200`
- `rg --files src | rg '(data|repository|Repository|selectors|hydration|normalizers|mock|dummy|feature-data|contexts|hooks)'`
- Script local en Python para estimar consumo real de módulos `src/shared/**` (consumidor único / sin consumidores).
- Inspección manual de módulos críticos de rutas, repositorios, hooks y vistas.

## Hallazgos principales

### 1) Duplicación real de lógica (misma responsabilidad en dos ubicaciones)

#### 1.1 `opinionFormatting` duplicado literalmente

Existe una copia 1:1 de la misma utilidad en:

- `src/components/feeds/opinion/opinionFormatting.js`
- `src/shared/feature-data/opinionFormatting.js`

Esto rompe DRY y abre la puerta a divergencias silenciosas cuando se edite una copia y no la otra.

**Impacto:** medio-alto (fácil inconsistencia futura).

---

#### 1.2 Formateo numérico duplicado por intención

Hay dos utilidades para compactar/formatear números en:

- `src/shared/utils/date.js` (`formatNumber`)
- `src/shared/utils/numbers.js` (`formatCompactNumber`)

Ambas cubren el mismo objetivo de dominio (representación compacta) pero con reglas distintas, lo que puede producir UI inconsistente según dónde se use cada una.

**Impacto:** alto (inconsistencia visible en producto).

---

### 2) Inconsistencias de routing y contratos (síntomas de deuda estructural)

#### 2.1 Ruta duplicada en `AppRouter`

La ruta `ROUTE_PATHS.newsDetail()` aparece registrada dos veces en el árbol principal.

**Impacto:** bajo-medio hoy, pero es olor de mantenimiento (ruido y riesgo de regresión en futuras refactorizaciones).

#### 2.2 Contrato de parseo redundante/erróneo en helpers

En `parseDetailRoute`, el patrón regex contiene `news` repetido (`news|opinion|news`), y el flujo contiene ramas redundantes para `news`.

**Impacto:** medio (complejidad accidental y menor legibilidad/confianza del contrato).

---

### 3) “Shared” con elementos de alcance local o no usados

El análisis estático muestra varios casos de módulos en `shared/` con consumo de **un único consumidor** o sin consumo actual (al menos vía imports estáticos).

#### 3.1 Candidatos claros a relocalizar (consumidor único)

Ejemplos:

- `src/shared/hooks/useComposerState.js` → usado por Home.
- `src/shared/hooks/useFollowState.js` → usado por Profile.
- `src/shared/hooks/useTransientFeedback.js` → usado por Following.
- `src/shared/api/http.js` → usado por `home.api.js`.

Si una pieza no tiene uso transversal real, tenerla en `shared/` incrementa costo cognitivo y falsa generalidad.

**Impacto:** medio-alto (arquitectura difusa).

#### 3.2 Módulos potencialmente ociosos

Aparecen módulos sin referencias por import estático (ej.: `NewsItemActionsContext`, `ProfileNavigationContext`, `shared/domain/hydration.js`, `shared/feature-data/opinionFormatting.js`).

Esto requiere confirmación final con búsqueda de uso dinámico, pero es una señal fuerte de “lastre” estructural.

**Impacto:** medio (ruido + deuda).

---

### 4) Patrones de interfaz no homogéneos

Conviven convenciones de naming y fronteras distintas para objetivos similares:

- `.page.jsx` vs `Page.jsx`;
- `*.logic.js` en algunas vistas vs `logic/useXController.js` en otras;
- mezcla de `feature-data/`, `controller`, `helpers` y `logic` según interfaz.

La variedad no parece deliberada por dominio, sino evolución orgánica sin contrato único de módulo.

**Impacto:** alto (onboarding lento, refactors costosos, mayor probabilidad de duplicación).

---

### 5) Ceremonia estructural en la capa de rutas

La capa `app/pages/*Route.jsx` + `createScopedPageRoute` + `createDynamicScopedPageRoute` aporta separación útil, pero también introduce archivos-wrapper muy delgados cuya responsabilidad puede resultar puramente ceremonial en varias rutas estáticas.

No es un problema binario “quitar todo”, pero sí hay oportunidad de simplificar y unificar patrones para reducir superficie de mantenimiento.

**Impacto:** medio.

## Diagnóstico consolidado

El problema principal no es “falta de carpetas”, sino:

1. **Falsa compartición** (local en `shared`),
2. **duplicación activa** (utils/formatters y feature-data),
3. **convenciones múltiples coexistiendo** para el mismo tipo de responsabilidad,
4. **residuos estructurales** (módulos sin consumo claro).

En resumen: hay síntomas claros de ausencia de un contrato operativo único para “dónde vive cada cosa”.

## Propuesta de plan (sin tocar código aún)

### Fase A — Inventario de verdad (rápida)

1. Generar mapa de dependencias por carpeta y detectar:
   - shared con un consumidor,
   - shared sin consumidores,
   - duplicados semánticos (mismo nombre/objetivo en rutas distintas).
2. Clasificar cada archivo en: `global-shared`, `feature-shared`, `view-local`, `obsolete`.

### Fase B — Definir contrato estructural único

Decidir y documentar una única taxonomía (ejemplo):

- `shared/` solo para piezas consumidas por **2+ dominios de interfaz**;
- `interfaces/<Vista>/` para todo lo local de la vista;
- `components/` para UI reutilizable **real** (no “por si acaso”);
- `repositories/` como frontera única de acceso a datasets/mock/state derivado.

### Fase C — Refactor por lotes seguros

1. Eliminar duplicados exactos (primero `opinionFormatting`).
2. Unificar utilidades de números en una sola fuente de verdad.
3. Relocalizar shared de consumidor único a su vista/componente.
4. Eliminar o archivar módulos ociosos tras verificación final.
5. Limpiar routing redundante (duplicados de rutas y regex repetidos).

### Fase D — Guardrails anti-regresión

- Regla de lint/CI: bloquear imports a `shared/` si el módulo no es transversal.
- Script de auditoría periódica (consumidores por archivo).
- Checklist de PR con criterio de “fuente única de verdad + DRY”.

## Riesgos a vigilar en el refactor

- Mover demasiado rápido piezas que sí están a punto de ser reutilizadas.
- Romper tests por paths de import.
- “Sobrecorregir” y crear micro-módulos innecesarios.

## Conclusión

Tu diagnóstico es correcto: hay inconsistencia estructural objetiva y duplicación real.

La recomendación es atacar primero lo **objetivamente medible** (duplicados, shared monocliente, ociosos), definir contrato único de ubicación, y después refactorizar por lotes pequeños con verificación continua.
