## 📋 REPORTE: DIAGNÓSTICO ESTRUCTURAL

He identificado **19 violaciones** agrupadas en **5 áreas críticas**:

### 🔴 **CRÍTICO** (6 problemas)

| Problema | Ubicación | Impacto | Causas |
|----------|-----------|--------|--------|
| **Duplicación de decoradores** | `forumsLogic.helpers.js` + `forum/homeFeed.js` | Dos funciones idénticas (`decorateNews`, `decorateComment`) que pueden desincronizarse | Lógica de transformación dispersada |
| **Feature-data re-exportando repositories** | `Forums/feature-data/index.js` | Data canónica viajando por capas equivocadas | Confusión de responsabilidades |
| **Feature-data con lógica de dominio** | `Lists/AddNewsToList/feature-data.js` | Mezcla UI config con funciones de repository | Fronteras arquitectónicas borrosas |
| **Prop drilling masivo** | `FeedDetailPanel.jsx` | 25+ props sin contexto centralizado | No hay Context para state compartido |
| **JSX que no es componente** | `commentRenderers.jsx` | Solo exporta funciones puras, no componentes React | Extensión incorrecta (debería ser `.js`) |
| **CSS riesgoso en scroll** | `FeedVideoPlayer.module.css` | `contain: paint` + `transform` + `will-change` simultáneamente = riesgo de jitter | Anti-pattern de composición |

### 🟠 **MAYOR** (11 problemas)

| Problema | Ubicación | Raíz |
|----------|-----------|------|
| Falta `.logic.js` | `FeedDetailPanel.jsx`, `FeedItemComments.jsx` | Lógica dispersada en JSX |
| Prop drilling en controlador | `Home.page.jsx` + `useHomeController()` | No hay Context para ~30 propiedades |
| `will-change` innecesaria | `ThreeColumnLayout.css`, `MediaCropModal.css` | Optimización prematura sin razón técnica |
| Wrapper trivial | `NewsDetailPanel.jsx` (solo 5 líneas) | Abstracción sin valor |
| `overflow + backdrop-filter` | 5 archivos CSS | Riesgo potencial de jitter con effectos visuales futuros |

### 🟡 **MENOR** (2 problemas)

- Documentación insuficiente en `Home.navigation.js`
- Estructura confusa: `Profile/shared/` con solo CSS

---

## 🎯 **PUNTOS CLAVE DEL DIAGNÓSTICO**

✅ **Lo que SÍ está bien:**
- No hay imports cruzados entre interfaces (aislamiento respetado)
- Estructura general de carpetas es correcta
- `shared/` es usado apropiadamente en la mayoría de casos

❌ **Lo que está ROTO:**
1. **Data consistency**: Duplicación + flujo confuso entre `feature-data` ↔ `repositories`
2. **Prop drilling**: Dos focos (`FeedDetailPanel`, `Home.page`) sin contexto centralizado
3. **Estructura física**: Lógica mezclada en JSX en lugar de `.logic.js`
4. **CSS**: Decoración incorrecta de composición sin motivos técnicos claros

---

## 📌 **RECOMENDACIONES (Priorizadas)**

### **P0 - Resolver primero (Arquitectura)**
1. **Centralizar data repositories**: Un único lugar para `decorateNews`, `decorateComment`, etc.
2. **Crear Context para FeedDetailPanel**: Reemplazar 25 props con 1-2 contextos
3. **Crear Context para Home**: Centralizar ~30 props del controller

### **P1 - Hacer después (Estructura)**
4. Separar lógica: Crear `FeedDetailPanel.logic.js`, `FeedItemComments.logic.js`
5. Renombrar: `commentRenderers.jsx` → `commentRenderers.js`
6. Limpiar CSS: Eliminar `will-change`, `contain` innecesarias

### **P2 - Refactors menores**
7. Documentar o eliminar `NewsDetailPanel` wrapper
8. Resolver `Profile/shared/` (merging o renaming)
9. Documentar `Home.navigation.js`

---

## 💡 **Conclusión**

**La raíz del problema es la falta de capas claras de estado compartido (Context).** Esto causó:
- Canales de prop drilling largos
- Duplicación de lógica (para evitar prop drilling)
- Feature-data con lógica de dominio (por falta de centralización)

**Los fixes más impactantes serían:**
1. **Context para FeedDetailPanel** (~1-2h)
2. **Context para Home** (~1-2h)
3. **Consolidar decoradores** (~30 min)

¿Quieres que profundice en alguno de estos? ¿O prefieres que genere un **plan de remediación ejecutable** para empezar con P0?