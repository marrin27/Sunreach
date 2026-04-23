# Retirada final del runtime legacy completada

Fecha: 2026-04-07.

## Archivos legacy eliminados en esta PR final

- `src/app/BrowserAppRoot.jsx`
- `src/app/AppRouter.jsx`
- `app/legacy/page.jsx`
- `src/index.js`
- `src/app/pages/FeedEntityRoute.jsx`
- `src/app/pages/ProfilePageRoute.jsx`

## Dependencias eliminadas de `package.json`

- `react-router-dom`
- `react-scripts`

Además:
- se eliminó el `jest.moduleNameMapper` legacy para router,
- el script de test CRA fue retirado y reemplazado por un script neutro (`test`).

## Limpieza de acoplamientos residuales

Se sustituyeron los últimos usos de router legacy por navegación cliente simple compartida en:
- `src/platform/next/navigation/clientRouter.js`

Y se migraron consumidores residuales:
- `src/interfaces/Home/logic/useHomeController.js`
- `src/interfaces/Home/logic/useHomeInteractions.js`
- `src/interfaces/Explore/logic/useExploreController.js`
- `src/interfaces/Notifications/logic/useNotificationsController.js`
- `src/interfaces/Profile/logic/useProfileController.js`
- `src/shared/hooks/useFeedRouteBridge.js`
- `src/interfaces/Explore/Explore.page.jsx`
- `src/interfaces/NotFound/NotFound.page.jsx`

## Tests/mocks legacy retirados o adaptados

- Se retiraron tests de integración legacy ya muertos en `src/app/__tests__/routes/*`.
- Se adaptaron mocks de router en:
  - `src/interfaces/Home/logic/__tests__/useHomeInteractions.test.jsx`
  - `src/shared/hooks/__tests__/useFeedRouteBridge.integration.test.jsx`
  para usar `clientRouter` en lugar de `react-router-dom`.

## Estado final

- No quedan imports de `react-router-dom` ni `react-router/*` en runtime o tests.
- El proyecto queda preparado para vivir solo con Next, sin fallback `/legacy`.
