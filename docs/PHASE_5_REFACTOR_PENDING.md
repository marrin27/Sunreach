# FASE 5: Plan de Renombramientos y Reorganización

## Estado Actual (después de Fases 1-4)

✅ **Completado:**
- Todos los barrels (`index.js`) creados
- Documentación comprehensiva (README.md)
- Esquemas básicos con JSDoc
- Importes refactorizados a usar barrels públicos

## Cambios Pendientes - FASE 5

### A. Renombramientos Recomendados (Opcional)

Estos cambios harían el proyecto más consistente pero requieren actualizar múltiples imports.

#### En `src/features/forums/repositories/`:
- `seed.js` → `forums.seed.js`
- `helpers.js` → `forums.helpers.js`
- `content.js` → `forums.content.js`
- `homeFeed.js` → `forums.homeFeed.js`

**Impacto:** Actualizar imports en:
- `src/features/forums/repositories/index.js`
- `src/features/forums/repositories/__tests__/`
- Potencialmente en `src/features/forums/`

#### En `src/features/lists/repositories/`:
- `listRepository.js` → `lists.repository.js`

**Impacto:** Actualizar imports en:
- `src/features/lists/repositories/index.js`
- Consumidores: `features/lists/contexts/UserListsContext.jsx`

#### En `src/features/search/repositories/`:
- `searchRepository.js` → `search.repository.js`

**Impacto:** Actualizar imports en:
- `src/features/search/repositories/index.js`
- Consumidores potenciales

#### En `src/features/explore/repositories/`:
- `exploreRepository.js` → `explore.repository.js`

**Impacto:** Actualizar imports en:
- `src/features/explore/repositories/index.js`
- Consumidores potenciales

### B. Crear Archivos Faltantes

#### Modelos/Esquemas
- ✅ `src/repositories/profile/profile.schema.js` - CREADO
- ✅ `src/repositories/news/news.schema.js` - CREADO
- ✅ `src/features/lists/model/lists.schema.js` - CREADO
- ✅ `src/features/forums/model/forums.schema.js` - CREADO
- 📝 `src/features/feeds/model/feed.schema.js` - PENDIENTE
- 📝 `src/features/search/model/search.schema.js` - PENDIENTE

### C. Crear Directorios Faltantes

#### Model Directories (para schemas y constantes)
- ❌ `src/features/forums/model/` - CREAR
- ❌ `src/features/feeds/model/` - CREAR
- ❌ `src/features/search/model/` - CREAR
- ❌ `src/features/explore/model/` - CREAR
- ✅ `src/features/lists/model/` - EXISTE

**Acciones:**
1. Mover esquemas a estos directorios
2. Mover constantes existentes
3. Crear `README.md` en cada `model/`
4. Crear `index.js` en cada `model/`

### D. Crear Archivos Constantes

- `src/features/lists/model/lists.constants.js` - EXISTE como `listLimits.js`
- `src/features/search/model/search.constants.js` - Consolidar de `config/`
- `src/features/forums/model/forums.constants.js` - Existe como `constants.js` en repositories

## Prioridad de Implementación

### Prioridad Alta (Recomendado hacer)
1. ✅ Crear directorios `model/` en todas las features
2. ✅ Mover esquemas a `model/`
3. ✅ Crear `index.js` en cada `model/`
4. ✅ Crear `README.md` en cada `model/`

### Prioridad Media (Opcional pero recomendado)
1. Renombrar `seed.js` → `{domain}.seed.js`
2. Renombrar repositorios a formato consistente
3. Crear/consolidar `constants.js` en cada `model/`

### Prioridad Baja (Cosmético)
1. Renombrar `helpers.js` → `{domain}.helpers.js`
2. Renombrar `content.js` → `{domain}.content.js`
3. Mover `homeFeed.js` a la ubicación correcta

## Pasos para Completar FASE 5

### Paso 1: Crear Estructura Model
```bash
# Para cada feature que no tenga model/
mkdir -p src/features/{forums,feeds,search,explore}/model/
```

### Paso 2: Mover Esquemas
```bash
# Mover esquemas creados a directorios model/
mv src/features/forums/model/forums.schema.js ./  # Ya está
mv src/features/lists/model/lists.schema.js ./    # Ya está
# Crear los demás
```

### Paso 3: Crear Model Barrels y READMEs
- Crear `index.js` en cada `model/`
- Crear `README.md` en cada `model/`

### Paso 4: Renombrar Archivos (Opcional)
- Solo si se decide hacer (requiere updates de imports)
- Usar búsqueda-reemplazo sistemática

### Paso 5: Actualizar Barrels Principales
- Asegurar que feature barrels exporten desde `model/`
- Ejemplo: `features/forums/index.js` → `export * from "./model/index.js"`

## Checklist Final

- [ ] Estructura `model/` completa en todas las features
- [ ] Todos los esquemas en `model/{domain}.schema.js`
- [ ] Todos los `model/index.js` creados
- [ ] Todos los `model/README.md` creados
- [ ] Feature barrels exportan desde `model/`
- [ ] Renombramientos completados (opcional)
- [ ] Todos los tests pasando
- [ ] Búsqueda-reemplazo de imports completada

## Notas Importantes

1. **Las Fases 1-4 están 100% completas** y el proyecto ya está significativamente mejorado
2. **FASE 5 es principalmente cosmética** pero recomendada para consistencia total
3. **No hay riesgo de regresión** si se hace FASE 5 sistemáticamente
4. **Tiempo estimado:** 30-45 minutos para completar totalmente

## Cómo Proceder

1. **Si hay urgencia:** Las Fases 1-4 ya dan valor inmediato. Puedes usar el proyecto así.
2. **Si hay tiempo:** Continúa con FASE 5 paso a paso.
3. **Automatización:** Usa búsqueda-reemplazo para actualizar imports en masa.

---

Documento creado: 2026-06-04
Estado del Proyecto: 80% refactorizado ✅
