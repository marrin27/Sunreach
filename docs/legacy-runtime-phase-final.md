# Legacy runtime inventory (fase de reducción final)

Fecha de revisión: 2026-04-07.

## 1) Árbol legacy aún accesible por `/legacy`

Entrada Next:
- `app/legacy/page.jsx` renderiza `BrowserAppRoot`.

Runtime legacy residual:
- `src/app/BrowserAppRoot.jsx` (usa `BrowserRouter` con `basename="/legacy"`).
- `src/app/AppRouter.jsx` (router residual de compatibilidad).

Comportamiento residual actual:
- Cualquier ruta bajo `/legacy/*` se redirige a `ROUTE_PATHS.home` (`/home`).
- No se renderiza ya el árbol histórico completo de rutas legacy.

## 2) Clasificación A/B/C

### A — Ya eliminable
- `src/app/AppShell.jsx` (eliminado en esta fase).
- Declaración masiva de rutas legacy en `AppRouter` (podada en esta fase).

### B — Mantener temporalmente (compatibilidad)
- `app/legacy/page.jsx` como punto de entrada de compatibilidad explícito.
- `src/app/BrowserAppRoot.jsx` como frontera residual para handoff legacy controlado.
- `src/app/AppRouter.jsx` en modo residual (redirección única).

### C — Bloqueos reales pendientes
- Persisten imports de `react-router-dom` fuera de `/legacy` en:
  - `src/app/pages/*Route.jsx`
  - `src/interfaces/**/logic/*` y vistas aún acopladas a hooks de router
  - `src/shared/hooks/useFeedRouteBridge.js`
  - `src/app/layouts/*.jsx`, `src/app/routes/*.jsx`, tests
- `src/index.js` sigue arrancando `BrowserAppRoot` para runtime CRA.
- Mientras exista `src/index.js` + consumo de router en interfaces, `react-scripts` y `react-router-dom` no son removibles sin adaptación adicional.

## 3) Dependencias residuales de `react-router-dom`

Símbolos aún usados: `BrowserRouter`, `Routes`, `Route`, `Navigate`, `Outlet`, `useNavigate`, `useLocation`, `useParams`, `Link`, `MemoryRouter`.

Necesidad real actual:
- **Necesarios**: hooks/componentes usados por wrappers/logic legacy que aún viven en `src/app/pages`, `src/interfaces`, `src/shared/hooks`.
- **Deuda muerta retirada**: árbol de rutas legacy completo que vivía en `AppRouter`.

## 4) Retirada final mecánica (checklist)

Para eliminar `AppRouter`:
1. Borrar `src/app/AppRouter.jsx`.
2. Sustituir el uso en `BrowserAppRoot` por redirección directa o eliminar `BrowserAppRoot` completo.

Para eliminar `BrowserRouter` / `react-router-dom`:
1. Borrar `src/app/BrowserAppRoot.jsx`.
2. Migrar wrappers `src/app/pages/*Route.jsx` a versión Next-only (sin hooks de `react-router-dom`).
3. Migrar hooks/controladores en interfaces que usan `useNavigate/useLocation/useParams/Link`.
4. Limpiar guards/layouts legacy (`src/app/layouts/*`, `src/app/routes/*`) si quedan sin uso.
5. Eliminar tests que dependen de `MemoryRouter` o migrarlos a utilidades Next.

Para eliminar `src/index.js`:
1. Borrar bootstrap CRA.
2. Ajustar scripts de package para no ejecutar `react-scripts`.

Para eliminar `react-scripts`:
1. Confirmar que no se usa CRA entrypoint.
2. Quitar scripts CRA del `package.json`.
3. Quitar dependencia `react-scripts`.

## 5) Resultado de esta fase

- Se redujo `/legacy` a residuo real (hoy solo redirige a `/home`).
- Se dejó lista una retirada final mayormente mecánica, centrada en desacoplar imports de `react-router-dom` fuera del fallback.
