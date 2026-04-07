# Legacy runtime inventory (fase penúltima de desacoplamiento)

Fecha de revisión: 2026-04-07.

## 1) Inventario exacto de imports residuales (`react-router-dom` / `react-router/*`)

### Runtime legacy / fallback
- `src/app/BrowserAppRoot.jsx` → `BrowserRouter`.
- `src/app/AppRouter.jsx` → `Routes`, `Route`, `Navigate`.

### Runtime de páginas legacy (`src/app/pages/*Route.jsx`)
- `src/app/pages/FeedEntityRoute.jsx` → `useLocation`, `useNavigate`, `useParams`.
- `src/app/pages/ProfilePageRoute.jsx` → `useLocation`, `useParams`.

### Interfaces / hooks aún acoplados
- `src/interfaces/Explore/Explore.page.jsx` → `Navigate`.
- `src/interfaces/Explore/logic/useExploreController.js` → `useNavigate`.
- `src/interfaces/Profile/logic/useProfileController.js` → `useNavigate`.
- `src/interfaces/Home/logic/useHomeController.js` → `useNavigate`.
- `src/interfaces/Home/logic/useHomeInteractions.js` → `useLocation`.
- `src/interfaces/Notifications/logic/useNotificationsController.js` → `useNavigate`.
- `src/interfaces/NotFound/NotFound.page.jsx` → `Link`.
- `src/shared/hooks/useFeedRouteBridge.js` → `useLocation`, `useNavigate`.

### Tests / configuración de tests
- `src/interfaces/Home/logic/__tests__/useHomeInteractions.test.jsx` → `jest.mock("react-router-dom")`.
- `src/shared/hooks/__tests__/useFeedRouteBridge.integration.test.jsx` → `jest.mock("react-router-dom")`.
- `package.json` → `jest.moduleNameMapper` para `react-router-dom` y `react-router/dom`.

## 2) Clasificación A/B/C/D por archivo

### A — Ya muerto, eliminable directo (eliminado en esta fase)
- `src/app/layouts/AppLayout.jsx`.
- `src/app/layouts/RootLayout.jsx`.
- `src/app/routes/routeGuards.jsx`.
- `src/app/routes/useNavigateTo.js`.
- `src/app/routes/useLegacyRouteHandoff.js`.
- `src/app/__tests__/routes/forumAndProfile.integration.test.jsx`.
- `src/app/__tests__/routes/historyNavigation.integration.test.jsx`.

### B — Reemplazable fácilmente por lógica Next/utilidades existentes
- `src/interfaces/Explore/Explore.page.jsx` (`Navigate` → `onNavigatePath`/host Next).
- `src/interfaces/NotFound/NotFound.page.jsx` (`Link` → navegación via callback).
- `src/interfaces/*/logic` con `useNavigate`/`useLocation` cuando ya reciben `onNavigatePath` o route-contract desde host.

### C — Vive por fallback `/legacy`
- `src/app/BrowserAppRoot.jsx`.
- `src/app/AppRouter.jsx`.
- `src/app/pages/FeedEntityRoute.jsx`.
- `src/app/pages/ProfilePageRoute.jsx`.

### D — Solo tests (adaptación mínima)
- `src/interfaces/Home/logic/__tests__/useHomeInteractions.test.jsx`.
- `src/shared/hooks/__tests__/useFeedRouteBridge.integration.test.jsx`.
- `package.json` (`moduleNameMapper` de jest para router legacy).

## 3) Cambios aplicados en esta fase (mínimos y seguros)

1. Se eliminaron wrappers legacy muertos y guards/layouts no usados tras podar `AppRouter`.
2. Se simplificaron los `*Route.jsx` que solo servían a handoff legacy (`Home`, `Explore`, `Trend`, `Search`, `Following`, `Notifications`, `History`, `Lists`, `Settings`, `Forums`, `Login`) para que usen directamente su variante `*Standalone`, eliminando imports de `react-router-dom` y `useLegacyRouteHandoff` en esos archivos.
3. Se mantuvo sin tocar la parte realmente residual (`BrowserAppRoot`, `AppRouter`, `FeedEntityRoute`, `ProfilePageRoute`) para no romper el fallback final.

## 4) Superficie residual final de `react-router-dom`

Después de esta pasada, la dependencia queda limitada a:
- fallback `/legacy` + 2 rutas legacy específicas (`FeedEntityRoute`, `ProfilePageRoute`),
- algunos hooks/interfaces aún acoplados,
- dos tests con mocks de router.

## 5) Checklist mecánico para la PR final

1. Borrar `src/app/BrowserAppRoot.jsx` y `src/app/AppRouter.jsx`.
2. Borrar `src/index.js` (entry CRA).
3. Borrar/reescribir `FeedEntityRoute` y `ProfilePageRoute` hacia Next-only.
4. Sustituir en interfaces/hooks los últimos `useNavigate/useLocation/Navigate/Link` por callbacks/contratos Next.
5. Adaptar o retirar tests con `jest.mock("react-router-dom")`.
6. Limpiar `package.json`:
   - quitar `react-router-dom`,
   - quitar `react-scripts`,
   - quitar `moduleNameMapper` de router legacy,
   - actualizar script `test` fuera de CRA.

## 6) Estado de bloqueo para el siguiente paso

- `BrowserAppRoot` y `src/index.js` aún no son borrables sin hacer el paso final de desacople en `FeedEntityRoute/ProfilePageRoute` y en los hooks/interfaces que todavía consumen router.
- La siguiente PR ya puede ser **casi** de borrado mecánico, con una adaptación mínima adicional en los archivos listados en categorías B/C/D.
