# Limpieza final: Next App Router como única fuente de verdad

## 1) Diagnóstico técnico (qué seguía activo)

La capa activa de Next (`app/**`) todavía dependía de `src/app/**` para:

- wrappers de página (`src/app/pages/*`) usados por prácticamente todas las rutas en `app/**`;
- host de navegación y shell (`src/platform/next/*`), incluyendo contratos de apertura/cierre de detalle y media;
- helpers de rutas (`src/app/routes/*`) consumidos por interfaces y hooks de navegación;
- estado global de UI y memoria de vistas (`src/app/state/*`);
- providers globales (`src/app/AppProviders.jsx`) puenteando el árbol nuevo con estructura legacy.

Además existían restos explícitos de convivencia con CRA/legacy:

- `src/app/AppRoot.jsx` y `src/app/BrowserAppRoot.jsx` con `BrowserRouter`;
- `src/app/routes/useLegacyRouteHandoff.js`;
- scope reservado `legacy` y ruta `app/legacy/page.jsx`;
- contratos auxiliares de navegación con naming legacy (`legacyFeedNavigation`, `feedNavigationLegacyCompat`) y helper sin consumidores (`openFeedEntity`).

## 2) Plan ejecutado

1. Reubicar dependencias activas desde `src/app/**` a módulos estables dentro de `src/shared/**` y `src/components/**`.
2. Reapuntar todas las rutas de Next (`app/**`) a las nuevas ubicaciones.
3. Reapuntar interfaces/hooks/componentes que seguían importando helpers de `src/app/routes/*`.
4. Eliminar puentes de convivencia CRA (`useLegacyRouteHandoff`, scope/ruta `legacy`, `BrowserRouter` heredado).
5. Reescribir contrato de navegación de feed para usar helpers neutrales orientados a rutas Next (`feedRouteState.js`) y retirar helpers legacy/compat obsoletos.
6. Eliminar completamente `src/app`.
7. Verificar compilación productiva con `next build` y ausencia total de referencias residuales.

## 3) Archivos eliminados

- `app/legacy/page.jsx`
- `src/app/AppRoot.jsx`
- `src/app/AppShell.jsx`
- `src/app/BrowserAppRoot.jsx`
- `src/app/README.md`
- `src/app/routes/useLegacyRouteHandoff.js`
- `src/platform/next/navigation/legacyFeedNavigation.js`
- `src/platform/next/navigation/feedNavigationLegacyCompat.js`
- `src/platform/next/navigation/__tests__/legacyFeedNavigation.test.js`
- `src/platform/next/navigation/__tests__/feedNavigationLegacyCompat.test.js`
- `src/platform/next/routing/helpers/openFeedEntity.js`
- `src/platform/next/routing/__tests__/helpers/openFeedEntity.test.js`
- `src/platform/next/routing/__tests__/navigation/openFeedEntity.test.js`

## 4) Archivos movidos/renombrados

- `src/app/AppProviders.jsx` → `src/shared/providers/AppProviders.jsx`
- `src/app/features/composer/ComposerHost.jsx` → `src/components/composer/ComposerHost.jsx`
- `src/app/features/composer/ComposerProvider.jsx` → `src/components/composer/ComposerProvider.jsx`
- `src/app/state/pageMemoryStore.js` → `src/shared/state/pageMemoryStore.js`
- `src/app/state/uiStore.js` → `src/shared/state/uiStore.js`
- `src/app/state/usePageMemory.js` → `src/shared/state/usePageMemory.js`
- `src/app/routes/*` → `src/platform/next/routing/helpers/*`
- `src/platform/next/*` → `src/platform/next/routing/next/*`
- `src/app/pages/*` → `src/platform/next/routing/pages/*`
- `src/app/state/createScopedPageRoute.js` → `src/platform/next/routing/state/createScopedPageRoute.js`
- `src/app/state/createDynamicScopedPageRoute.js` → `src/platform/next/routing/state/createDynamicScopedPageRoute.js`
- `src/app/state/PageViewStateScope.jsx` → `src/platform/next/routing/state/PageViewStateScope.jsx`
- `src/app/__tests__/...` → `src/platform/next/routing/__tests__/...`

## 5) Archivos modificados (flujo activo)

- Rutas Next `app/**` para consumir `@/platform/next/routing/*` y `@/shared/state/*`.
- `app/providers.jsx` para consumir `@/shared/providers/AppProviders`.
- Interfaces/controladores que importaban `app/routes/*` ahora apuntan a `shared/routing/helpers/*`.
- `src/platform/next/navigation/feedNavigationContract.js` reescrito contra `src/platform/next/navigation/feedRouteState.js` (nuevo) para mantener un contrato único basado en rutas Next.
- `src/platform/next/navigation/feedSelection.js` simplificado eliminando adaptadores de campos legacy.
- `src/platform/next/navigation/nonMediaReturnPath.js`, `nextNavigationContract.js`, `authNavigationContract.js` y hooks de navegación ajustados al contrato limpio.

## 6) Estado final

- `src/app` ya no existe como árbol funcional ni físico.
- No quedan imports del flujo activo hacia `src/app`.
- No quedan referencias activas a `react-router-dom`/`BrowserRouter`.
- No quedan módulos runtime con naming `legacy*` en la navegación activa de feed.
- El enrutado activo compila y se ejecuta únicamente sobre Next App Router (`app/**`).

## 7) Riesgos / revisión manual recomendada

- Validar manualmente navegación profunda (detalle/media/back) en `home`, `forums`, `profile`, `lists`, `notifications` para confirmar paridad UX tras la normalización final de paths de retorno.
- Revisar UX de restauración de scroll al cerrar media/detail en entradas con snapshots complejos (especialmente `forums` y `profile tabs`).
