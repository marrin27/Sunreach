# Contrato Arquitectónico de Interfaces

## Propósito

Definir un patrón **único y consistente** para todas las vistas/interfaces, evitando:
- Variación de naming (`.page.jsx` vs `Page.jsx`)
- Múltiples patrones de lógica (`*.logic.js`, `logic/useX`, `helpers`, etc.)
- Ceremonia estructural innecesaria
- Duplicación y confusión en onboarding

---

## 1. Naming y Estructura Base de Vista

### Convención Unificada

Toda vista debe seguir **este patrón único**:

```
src/interfaces/{NombreVista}/
├── {NombreVista}.page.jsx          # Componente principal (SIEMPRE .page.jsx)
├── {NombreVista}.module.css        # Estilos de la vista
├── index.js                        # Export de la página
├── logic/
│   ├── index.js                    # Barrel export de todos los hooks
│   ├── use{NombreVista}Controller.js # Orquestador central (si necesario)
│   ├── use{NombreVista}State.js     # Estado derivado
│   ├── use{NombreVista}Actions.js   # Acciones/handlers
│   └── ...otros hooks específicos
├── feature-data/
│   ├── index.js                    # Barrel export
│   ├── {nombreVista}.selectors.js  # Selectores/derivaciones
│   ├── {nombreVista}.api.js        # Llamadas HTTP
│   └── {nombreVista}.repository.js # Datos mock/acceso
└── parts/                          # Componentes compuestos internos
    ├── {Componente}/
    │   ├── {Componente}.jsx
    │   └── {Componente}.module.css
    └── ...
```

### Reglas

- **Siempre `.page.jsx`** para el archivo principal (nunca `Page.jsx`)
- **Siempre `logic/` para hooks**, no archivos `*.logic.js` sueltos en raíz
- **Siempre `feature-data/` para acceso a datos**, no directo en lógica
- **Siempre `parts/` para componentes internos** no reutilizables

---

## 2. Contenido de Archivos Clave

### `{NombreVista}.page.jsx` (Componente Principal)

```jsx
// Responsabilidad: Renderizar la estructura layout + orquestar child components
// NO: Contener lógica compleja, state derivado, API calls

import { useMemo } from "react";
import { useYourController } from "./logic";
import styles from "./{NombreVista}.module.css";
import SomePanel from "./parts/SomePanel/SomePanel";

export default function {NombreVista}Page() {
  const { state, handlers } = useYourController();
  
  return (
    <div className={styles.container}>
      <SomePanel data={state.data} onAction={handlers.onAction} />
    </div>
  );
}
```

### `logic/use{NombreVista}Controller.js` (Orquestador Central)

```js
// Responsabilidad: Centralizar y orquestar todo lo necesario para la vista
// Compone otros hooks y expone interfaz limpia a la página

import { useYourState } from "./use{NombreVista}State";
import { useYourActions } from "./use{NombreVista}Actions";

export function use{NombreVista}Controller() {
  const state = useYourState();
  const handlers = useYourActions();
  
  return {
    state,
    handlers,
  };
}
```

### `logic/use{NombreVista}State.js`

```js
// Responsabilidad: Derivar/calcular estado desde datos
// NO: API calls, manejo de eventos

import { useMemo } from "react";
import { select{NombreVista}Data } from "../feature-data";

export function use{NombreVista}State() {
  const data = select{NombreVista}Data();
  
  const derived = useMemo(() => ({
    filtered: data.filter(...),
    sorted: data.sort(...),
  }), [data]);
  
  return derived;
}
```

### `logic/use{NombreVista}Actions.js`

```js
// Responsabilidad: Manejo de eventos, triggers, side effects
// Compone acciones específicas

import { useCallback } from "react";
import { api{NombreVista} } from "../feature-data";

export function use{NombreVista}Actions() {
  const handleAction = useCallback(async (payload) => {
    const result = await api{NombreVista}.do(payload);
    // ...
  }, []);
  
  return {
    handleAction,
    // ...
  };
}
```

### `feature-data/index.js` (Barrel Export)

```js
export { select{NombreVista}Data } from "./{nombreVista}.selectors";
export { api{NombreVista} } from "./{nombreVista}.api";
export { repo{NombreVista} } from "./{nombreVista}.repository";
```

---

## 3. Patrón de Rutas (Reducir Ceremonia)

### Regla: Simplificar Wrappers

Si una ruta es **estática** (sin parámetros dinámicos o state especial):

```jsx
// ANTES (ceremonial):
// src/app/pages/SomePageRoute.jsx (wrapper delgado)
import SomePageRoute from "../interfaces/Some/Some.page.jsx";
export default SomePageRoute;

// DESPUÉS (directo):
// En AppRouter.jsx:
<Route path={ROUTE_PATHS.some} element={<SomePage />} />
```

Para rutas **dinámicas** (con `usePageMemory`, `createScopedPageRoute`):
- Mantener wrappers solo si hay lógica significativa
- De lo contrario, mover lógica a la página o controllers

---

## 4. Scope de Feeds: Regla Explícita

### Regla de Derivación de Scope

En `openFeedEntity.js` / `deriveRouteContext()`:

```
1. Si routeContext explícito → usar ese
2. Si feed.forumOnly === true → SIEMPRE usar scope.forum (aunque haya handle)
3. Si hay handle → usar scope.handle
4. Si solo hay forum → usar scope.forum
5. Si ninguno → sin scope
```

**Objetivo:** Impedir que feeds exclusivos de foro (forumOnly: true) 
usen handle de autor, lo que causa rutas incorrectas.

---

## 5. Migraciones: Plan de Fases

### Fase 1 — Unificar Naming (bajo riesgo)
- Renombrar `*Page.jsx` a `*.page.jsx`
- Actualizar imports en rutas

### Fase 2 — Reestructurar Logic (medio riesgo)
- Mover `*.logic.js` sueltos a `logic/`
- Crear barrel exports en `logic/index.js`

### Fase 3 — Simplificar Wrappers (bajo riesgo)
- Evaluar `app/pages/*Route.jsx` para eliminar ceremoniales
- Mantener solo los que tengan lógica significativa

### Fase 4 — Validación Anti-Regresión
- Lint rule: detectar archivos fuera de estructura
- Script: auditar imports incorrectos
- Test: validar scopeType en feeds

---

## Ejemplos de Aplicación

### Vista "limpia" siguiendo contrato (ej: Home)
```
src/interfaces/Home/
├── Home.page.jsx            ✅
├── Home.module.css          ✅
├── index.js                 ✅
├── logic/
│   ├── index.js
│   ├── useHomeController.js
│   ├── useHomeState.js
│   ├── useHomeActions.js
│   └── ...
├── feature-data/
│   ├── index.js
│   ├── home.selectors.js
│   ├── home.api.js
│   └── home.repository.js
└── parts/
    ├── FeedPanel/
    ├── ComposerPanel/
    └── ...
```

### Vista "vieja" (antes de migración) - NO seguir este patrón
```
src/interfaces/Some/
├── Some.page.jsx            ⚠️ (tiene mucha lógica aquí)
├── Some.logic.js            ❌ (fuera de logic/)
├── helpers.js               ❌ (sin ubicación clara)
├── SomeDetail.jsx           ❌ (debería ser parts/)
└── ...
```

---

## Cambios en AGENTS.md

Actualizar sección de reglas para incluir:

```markdown
# Regla de Scope en Feeds (Nueva)

- Todos los feeds de foros (forumOnly: true) SIEMPRE usan scope.forum
- No mixear handles de autores con feeds exclusivos de foro
- Validar en code review de PRs que modifiquen openFeedEntity.js
```

---

## Beneficios de Este Contrato

✅ **Predicibilidad:** Todo el mundo sabe dónde buscar cada cosa  
✅ **Onboarding:** Nuevos devs aprenden un patrón, no diez  
✅ **Mantenibilidad:** Refactors uniformes, menos sorpresas  
✅ **Prevención de bugs:** Scope rules claras evitan duplicación de feeds  
✅ **Testing:** Estructura uniforme → tests más consistentes  

---

## Next Steps

1. Comunicar contrato al equipo
2. Ejecutar migraciones fase a fase (con cherry-pick de vistas)
3. Configurar linting rules para forzar cumplimiento
4. Incluir checklist en PR template
