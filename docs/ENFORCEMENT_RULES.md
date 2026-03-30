# Enforcement Rules — Refactor Arquitectónico (30 Mar 2026)

## Reglas de Frontera: "Única Fuente de Verdad" de Datos

Después del refactor arquitectónico, se definen las siguientes reglas obligatorias:

### 1. ❌ Prohibido: Imports directos desde `shared/domain/` en archivos de UI

**Afectados:**
- `src/interfaces/**/**.page.jsx`
- `src/interfaces/**/logic/*.js`
- `src/interfaces/**/feature-data/*.js`
- `src/components/**/**.jsx`

**Regla No. 1:**
```javascript
// ❌ NO PERMITIDO (viejo patrón, viola frontera)
import { CURRENT_PROFILE_HANDLE } from "../../shared/domain/profiles";

// ✅ PERMITIDO (nuevo patrón)
import { useAppState } from "../../shared/contexts/AppStateContext";
const { currentProfileHandle } = useAppState();
```

**Excepciones documentadas:**
- AppProviders.jsx (punto de entrada del app)
- Contextos en `shared/contexts/` (permitido)
- Repositorios en `shared/repositories/` (permitido)

---

### 2. ❌ Prohibido: Patrón viejo en archivos raíz de interfaz

**Regla No. 2:**
```javascript
// ❌ NO PERMITIDO (patrón viejo)
export function useHistorialController() { /* */ }  // En: History/historyController.js

// ✅ PERMITIDO (patrón nuevo)
export default function useHistorialController() { /* */ }  // En: History/logic/useHistoryController.js
```

---

### 3. ✅ Nomenclatura Obligatoria

Todas las interfaces DEBEN seguir:

```
src/interfaces/{NombreVista}/
├── {NombreVista}.page.jsx          # Siempre .page.jsx
├── {NombreVista}.module.css        # Siempre CamelCase igual que vista
├── logic/
│   ├── use{NombreVista}Controller.js
│   └── use{NombreVista}*.js        # Prefijo use + Hook
├── feature-data/
│   ├── {nombreVista}.repository.js
│   └── {nombreVista}*.js
└── parts/
    └── {Componente}/{Componente}.jsx
```

**NO permitido:**
- ❌ `ListsPage.module.css` (debe ser `Lists.module.css`)
- ❌ `ForumsPage.module.css` (debe ser `Forums.module.css`)
- ❌ `Explore.logic.js` en raíz (debe estar en `logic/`)
- ❌ `Profile.logic.js` en raíz (debe estar en `logic/`)
- ❌ `*.logic.js` suelto (debe ser `logic/use*Controller.js`)

---

## Validación Rápida

**Script para auditar desviaciones:**
```bash
# Buscar imports directos de domain en UI
grep -r "import.*from.*shared/domain" \
  src/interfaces/*/**.{jsx,js} \
  src/components/*/**.{jsx,js} | grep -v "node_modules"

# Buscar *.logic.js fuera de logic/
find src/interfaces -name "*.logic.js" -not -path "*/logic/*"

# Buscar .module.css mal nombrado
find src/interfaces -name "*Page.module.css"
```

---

## Archivos Consolidados (Backwards Compatibility)

Los siguientes archivos son **deprecated** pero mantienen wrappers para compatibilidad:

1. **Notifications/notificationsController.js** → solo re-export desde feature-data  
2. **Following/followingController.js** → solo re-export desde feature-data
3. **History/historyController.js** → solo re-export desde logic/useHistoryController.js  
4. **Explore/Explore.logic.js** → solo re-export desde logic/useExploreController.js
5. **Profile/Profile.logic.js** → solo re-export desde logic/useProfileController.js

**Estos archivos serán eliminados en siguiente PR después de verificar zero imports.**

---

## Contexto de Recuperación: useAppState()

Para acceder a `CURRENT_PROFILE_HANDLE` desde cualquier componente de UI:

```javascript
import { useAppState } from "../../shared/contexts/AppStateContext";

export function MiComponente() {
  const { currentProfileHandle } = useAppState();
  // Usa currentProfileHandle en lugar de CURRENT_PROFILE_HANDLE
}
```

---

## Checklist de Validación (Post-Refactor)

- [ ] Ninguna interfaz importa directamente desde `shared/domain/`
- [ ] Todos los archivos `.page.jsx` usan nombre correcto (no *Page.jsx)
- [ ] Todos los `.module.css` son CamelCase sin sufijo "Page"
- [ ] Todo controlador está en `logic/use*Controller.js`
- [ ] Ningún `*.logic.js` suelto en raíz de interfaz
- [ ] AppStateProvider envuelve la app en AppProviders.jsx
- [ ] No hay imports de archivos deprecated en nuevos desarrollos
