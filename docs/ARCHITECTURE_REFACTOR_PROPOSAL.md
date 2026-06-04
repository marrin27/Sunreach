# Propuesta de Refactorización Arquitectónica

## Resumen Ejecutivo

El proyecto tiene problemas de **inconsistencia**, **falta de documentación** y **responsabilidades superpuestas** en los directorios `repositories/`, `features/`, `components/` e `interfaces/`. Esta propuesta unifica la estructura bajo principios claros, mejora la legibilidad y reduce el acoplamiento.

---

## Problemas Actuales

### 1. **Barrels Inconsistentes**
- ✅ `features/forums/repositories` → `index.js` bien documentado
- ❌ `features/lists/repositories` → SIN `index.js`
- ❌ `features/search/repositories` → SIN `index.js`
- ❌ `features/explore/repositories` → SIN `index.js`

**Consecuencia**: Importes frágiles tipo `@/features/lists/repositories/listRepository` en lugar de `@/features/lists/repositories`.

### 2. **Estructura Heterogénea en Features**
| Feature | Estructura |
|---------|-----------|
| `forums` | `repositories/` |
| `feeds` | `pagination/`, `repositories/`, `routing/` |
| `lists` | `contexts/`, `model/`, `repositories/` |
| `search` | `config/`, `model/`, `repositories/` |
| `explore` | `repositories/` |

**Consecuencia**: Imposible predecir dónde está la lógica. Patrón poco mantenible.

### 3. **Responsabilidades Superpuestas**
- `repositories/` = Entidades canónicas globales
- `features/{domain}/repositories/` = Composición específica de la feature
- Pero: `repositories/news/selectors.js` importa `features/feeds/repositories/` (circularidad)

### 4. **Falta de Documentación**
- Los archivos NO explican su propósito con docstrings
- Los barrels sin comentarios se olvidan
- La distinción entre `repositories/` y `features/{domain}/repositories/` NO está clara en todos los archivos

### 5. **Ubicación Confusa de Lógica**
- ¿Dónde va `NotificationRepository`? ¿En features o repositories?
- ¿Contexts dentro de features o en un sitio centralizado?
- ¿Config/Model es específico de la feature o compartido?

---

## Principios de la Solución

### P1: Barrels Obligatorios
Todo directorio público (que sea consumido desde fuera) **DEBE** tener `index.js` con exports explícitos.

### P2: Estructura Uniforme por Feature
Todas las features siguen el MISMO patrón:
```
features/{domain}/
├── index.js              # Barrel público
├── repositories/         # Acceso a datos
│   ├── index.js         # Barrel
│   ├── {domain}.api.js
│   ├── {domain}.repository.js
│   └── {domain}.selectors.js
├── contexts/            # Si necesita state compartido
│   └── {Domain}Context.jsx
├── model/               # Tipos, constantes, esquemas
│   └── {domain}.schema.js
└── README.md            # Documentación clara
```

### P3: Documentación Integrada
- Cada directorio tiene `README.md` explicando su propósito
- Cada archivo tiene comentarios JSDoc en cabecera
- Los barrels tienen comentarios claros sobre qué se exporta

### P4: Límites Claros
- **`repositories/`**: Entidades canónicas globales (profiles, news core)
- **`features/{domain}/repositories/`**: Composición y acceso específico de una feature
- **`interfaces/{View}/feature-data/`**: Lógica visual local de una interfaz
- **NO circular**: `repositories/` puede leer de `features/`, pero `features/` DEBE exportar publicamente

### P5: Una Feature = Un Dominio
- `forums` = todo lo relacionado con foros
- `feeds` = renderizado, paginación, reacciones de feeds (no es "todo")
- `lists` = gestión de listas de usuarios
- `search` = búsqueda
- `explore` = descubrimiento

---

## Estructura Propuesta

### A. `src/repositories/` (Entidades Canónicas Globales)

Contiene los datos y operaciones **centrales y compartidas**:

```
repositories/
├── index.js                         # Barrel principal (NUEVO)
├── README.md                        # Documentación clara
├── profile/
│   ├── index.js                     # NUEVO: barrel con exports públicos
│   ├── README.md                    # NUEVO: qué es, qué exporta
│   ├── profile.schema.js            # NUEVO: tipado básico
│   ├── currentUser.js               # Perfil del usuario autenticado
│   ├── hydration.js                 # Hidratar perfiles
│   ├── normalizers.js               # Normalizar datos
│   ├── selectors.js                 # Queries
│   └── __tests__/
├── news/
│   ├── index.js                     # NUEVO
│   ├── README.md                    # NUEVO
│   ├── news.schema.js               # NUEVO
│   ├── hydration.js
│   ├── normalizers.js
│   ├── selectors.js
│   └── __tests__/
├── opinion/
│   ├── index.js                     # NUEVO
│   ├── README.md                    # NUEVO
│   ├── opinion.schema.js            # NUEVO
│   ├── hydration.js
│   ├── normalizers.js
│   ├── selectors.js
│   └── __tests__/
└── shared/
    ├── README.md                    # NUEVO
    ├── apiRepository.js             # Contrato API
    ├── dateContract.js              # Contrato de fechas
    ├── hydration.js                 # Funciones transversales
    └── normalizers.js               # Normalizadores comunes
```

**Regla**: Solo entidades que son consumidas desde múltiples features Y que representan contratos globales del backend.

### B. `src/features/{domain}/` (Dominios de Producto)

Cada feature es autónoma, sigue el mismo patrón:

```
features/{domain}/
├── index.js                         # NUEVO: Barrel público
├── README.md                        # NUEVO: Propósito, estructura, consumidores
├── repositories/                    # Acceso a datos de la feature
│   ├── index.js                     # NUEVO: Barrel con exports públicos
│   ├── README.md                    # NUEVO
│   ├── {domain}.api.js              # Llamadas API (si aplica)
│   ├── {domain}.repository.js       # Composición de datos
│   ├── {domain}.selectors.js        # Queries
│   ├── {domain}.mutations.js        # Cambios de estado (opcional)
│   └── __tests__/
├── contexts/                        # NUEVO: Solo si necesita state
│   ├── {Domain}Context.jsx
│   └── use{Domain}Context.js        # Hook personalizado
├── model/                           # NUEVO: Tipos, esquemas, constantes
│   ├── {domain}.schema.js           # TypeScript/JSDoc tipos
│   ├── {domain}.constants.js        # Constantes
│   └── README.md                    # NUEVO
├── adapters/                        # NUEVO: Si la feature adapta datos externos
│   └── {domain}.adapter.js
└── __tests__/
```

#### B1. Features Específicas y su Estructura

**`features/forums/`** (La más completa actualmente)
```
forums/
├── index.js                         # NUEVO
├── README.md                        # NUEVO: Detalle de qué exporta
├── repositories/
│   ├── index.js                     # Existe pero mejorar documentación
│   ├── README.md                    # NUEVO
│   ├── forums.schema.js             # NUEVO
│   ├── forums.constants.js
│   ├── forums.seed.js               # Datos mock (RENOMBRAR de seed.js)
│   ├── forums.content.js            # Contenido de foros
│   ├── forums.mutations.js
│   ├── forums.helpers.js
│   ├── forums.selectors.js
│   ├── homeFeed.js                  # Lógica HOME específica
│   └── __tests__/
└── contexts/                        # NUEVO: Si Home usa contexto de foros
    └── README.md
```

**`features/feeds/`** (Compleja, multiresponsabilidad)
```
feeds/
├── index.js                         # NUEVO
├── README.md                        # NUEVO: Es composición de feed, NO todo
├── repositories/                    # Core de feeds
│   ├── index.js                     # NUEVO: Barrel
│   ├── README.md                    # NUEVO
│   ├── feedDocument.repository.js   # Documentos feed (RENOMBRAR)
│   ├── feedEntity.repository.js     # Entidades del feed (RENOMBRAR)
│   ├── feedDetail.api.js            # Detalle de feed
│   ├── feedReactions.api.js         # Reacciones
│   ├── feedPagination.api.js        # Paginación
│   ├── feedEnvelope.adapter.js      # Adaptación de formato
│   └── __tests__/
├── routing/                         # Lógica de rutas feed
│   ├── index.js                     # NUEVO
│   ├── README.md                    # NUEVO
│   ├── feedRouteService.js
│   ├── feedDebug.js
│   └── __tests__/
├── pagination/                      # Lógica de paginación
│   ├── index.js                     # NUEVO
│   ├── README.md                    # NUEVO
│   ├── feedPagination.logic.js
│   └── __tests__/
├── model/                           # NUEVO: Tipos y esquemas
│   ├── feed.schema.js
│   └── pagination.schema.js
└── contexts/                        # NUEVO: Si necesita state
    └── FeedContext.jsx
```

**`features/lists/`**
```
lists/
├── index.js                         # NUEVO
├── README.md                        # NUEVO
├── repositories/
│   ├── index.js                     # NUEVO: CRÍTICO
│   ├── README.md                    # NUEVO
│   ├── lists.repository.js          # Lógica de listas (RENOMBRAR)
│   ├── lists.selectors.js
│   ├── lists.mutations.js
│   └── __tests__/
├── contexts/
│   ├── UserListsContext.jsx
│   ├── useUserListsContext.js       # NUEVO: Hook personalizado
│   └── README.md                    # NUEVO
├── model/
│   ├── lists.schema.js              # NUEVO
│   ├── lists.constants.js           # NUEVO
│   └── README.md                    # NUEVO
└── __tests__/
```

**`features/search/`**
```
search/
├── index.js                         # NUEVO
├── README.md                        # NUEVO
├── repositories/
│   ├── index.js                     # NUEVO
│   ├── README.md                    # NUEVO
│   ├── search.repository.js         # Lógica búsqueda (RENOMBRAR)
│   ├── search.selectors.js
│   └── __tests__/
├── model/
│   ├── search.schema.js             # NUEVO
│   ├── search.constants.js          # NUEVO
│   └── README.md                    # NUEVO
├── config/
│   ├── searchConfig.js              # RENOMBRAR y DOCUMENTAR
│   └── README.md                    # NUEVO
└── __tests__/
```

**`features/explore/`**
```
explore/
├── index.js                         # NUEVO
├── README.md                        # NUEVO
├── repositories/
│   ├── index.js                     # NUEVO
│   ├── README.md                    # NUEVO
│   ├── explore.repository.js        # Lógica explore (RENOMBRAR)
│   ├── explore.selectors.js
│   └── __tests__/
├── model/
│   ├── explore.schema.js            # NUEVO
│   ├── explore.constants.js         # NUEVO
│   └── README.md                    # NUEVO
└── __tests__/
```

**`features/notifications/`** (Actualizar si existe)
```
notifications/
├── index.js                         # NUEVO
├── README.md                        # NUEVO
├── repositories/
│   ├── index.js                     # NUEVO
│   ├── README.md                    # NUEVO
│   ├── notifications.repository.js
│   ├── notifications.selectors.js
│   └── __tests__/
└── model/
    ├── notifications.schema.js
    └── README.md
```

### C. `src/components/` (Componentes Reutilizables)

Mantener la estructura actual pero mejorar documentación:

```
components/
├── README.md                        # NUEVO: Propósito y directrices
├── aside/
│   ├── index.js                     # NUEVO: Barrel
│   ├── README.md                    # NUEVO
│   └── [componentes]
├── bars/
│   ├── index.js                     # NUEVO
│   ├── README.md                    # NUEVO
│   └── [componentes]
├── feeds/
│   ├── index.js                     # NUEVO
│   ├── README.md                    # NUEVO
│   ├── feedCard/
│   │   ├── index.js
│   │   ├── FeedCard.jsx
│   │   ├── FeedCard.module.css
│   │   └── parts/
│   ├── detailPanel/
│   │   └── [estructura]
│   └── [más componentes]
├── menus/
│   ├── index.js                     # NUEVO
│   ├── README.md                    # NUEVO
│   └── [componentes]
├── modals/
│   ├── index.js                     # NUEVO
│   ├── README.md                    # NUEVO
│   └── [modales]
└── uiUtils/
    ├── index.js                     # NUEVO
    ├── README.md                    # NUEVO
    └── [utilidades]
```

### D. `src/interfaces/{View}/` (Vistas/Páginas)

Mantener estructura actual pero ser consistente:

```
interfaces/{View}/
├── index.js                         # Barrel
├── {View}.page.jsx                  # Componente principal
├── {View}.module.css
├── README.md                        # NUEVO: Propósito, consumos
├── hooks/
│   ├── index.js                     # Barrel
│   ├── use{View}Controller.js
│   └── use{View}State.js
├── feature-data/
│   ├── index.js                     # Barrel
│   ├── {view}.selectors.js          # Queries locales
│   ├── {view}.api.js                # API solo de esta vista
│   └── README.md                    # NUEVO
├── parts/                           # Componentes internos
│   ├── {Component}/
│   │   ├── {Component}.jsx
│   │   ├── {Component}.module.css
│   │   └── {Component}.parts.js (si necesita sub-parts)
│   └── README.md
└── __tests__/
```

---

## Cambios Específicos por Archivo

### Archivos que Necesitan `index.js` (Barrels)

| Ruta | Estado Actual | Estado Propuesto |
|------|---------------|------------------|
| `repositories/` | No exporta | ✅ Crear `index.js` |
| `repositories/profile/` | No exporta | ✅ Crear `index.js` |
| `repositories/news/` | No exporta | ✅ Crear `index.js` |
| `repositories/opinion/` | No exporta | ✅ Crear `index.js` |
| `repositories/shared/` | No exporta | ✅ Crear `index.js` |
| `features/forums/` | No exporta | ✅ Crear `index.js` |
| `features/feeds/` | No exporta | ✅ Crear `index.js` |
| `features/lists/` | No exporta | ✅ Crear `index.js` |
| `features/lists/repositories/` | No existe | ✅ Crear `index.js` |
| `features/search/` | No exporta | ✅ Crear `index.js` |
| `features/search/repositories/` | No existe | ✅ Crear `index.js` |
| `features/explore/` | No exporta | ✅ Crear `index.js` |
| `features/explore/repositories/` | No existe | ✅ Crear `index.js` |
| `components/aside/` | No exporta | ✅ Crear `index.js` |
| `components/bars/` | No exporta | ✅ Crear `index.js` |
| Todos `interfaces/{View}/hooks/` | Inconsistente | ✅ Estandarizar |

### Archivos que Necesitan `README.md`

Todos los directorios públicos (que son consumidos desde fuera).

---

## Reglas de Importes

### ✅ Permitido

```javascript
// Importar desde barrels públicos
import { getAllProfiles } from "@/repositories/profile";
import { getForoByRouteOrId } from "@/features/forums/repositories";
import { listFeedDocuments } from "@/features/feeds/repositories";
import { getUserLists } from "@/features/lists/repositories";

// Importar utilidades de librerías
import { useState } from "react";

// Importar desde interfaces (solo en components/)
import { useDetailSelection } from "@/hooks/useDetailSelection";
```

### ❌ Prohibido

```javascript
// Importar sub-módulos directamente
import { getProfileById } from "@/repositories/profile/selectors";  // ❌ Usar barrel
import { hydrateProfile } from "@/repositories/profile/hydration";  // ❌ Usar barrel

// Circularidad
// repositories/news/selectors.js importa de features/feeds/repositories/  // ❌

// Importar desde dentro de feature sin usar barrel
import fn from "@/features/forums/repositories/mutations";  // ❌ Usar barrel
```

---

## Plan de Implementación

### Fase 1: Crear Barrels (Sin romper imports)
1. Crear `index.js` en cada directorio sin mover archivos
2. Re-exportar todo desde los archivos existentes
3. Verificar que todo sigue funcionando

### Fase 2: Documentar
1. Crear `README.md` en cada directorio público
2. Agregar JSDoc a cada archivo principal

### Fase 3: Crear Esquemas/Model (Opcional)
1. Crear `{domain}.schema.js` con tipos/comentarios
2. Documentar tipos esperados

### Fase 4: Refactorizar Importes (Cuidadoso)
1. Actualizar importes a usar barrels
2. Tests para verificar que no hay regresiones

### Fase 5: Mover/Renombrar (Extenso)
1. Renombrar `seed.js` → `{domain}.seed.js`
2. Renombrar `repositories.js` → `{domain}.repository.js`
3. Reorganizar si es necesario

---

## Beneficios Esperados

| Beneficio | Impacto |
|-----------|--------|
| **Barrels consistentes** | Importes más claros, menos frágiles |
| **Estructura uniforme** | Fácil encontrar código, predecible |
| **Documentación clara** | Onboarding más rápido, menos bugs |
| **Responsabilidades definidas** | Menos acoplamiento, más fácil refactorizar |
| **Esquemas/Tipos** | Seguridad de tipos, IDE autocomplete |
| **Reducción de deuda** | Código legacy más manejable |

---

## Siguiente: Implementación

Seguir con:
1. ✅ Fase 1: Crear barrels
2. ✅ Fase 2: Documentar
3. ✅ Fase 3: Crear esquemas (selectivos)
4. ✅ Fase 4: Refactorizar importes
5. ✅ Fase 5: Mover/renombrar (si aplica)
