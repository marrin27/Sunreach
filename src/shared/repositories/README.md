# shared/repositories

Esta carpeta define la **frontera de acceso a datos de dominio** que consume el frontend.

## Regla de ubicación
- `shared/data/**`: backend simulado actual. Aquí viven payloads mock, hidratación, normalización y utilidades estrictamente ligadas a ese origen temporal.
- `shared/repositories/**`: capa de acceso del frontend. La UI, hooks de pantalla, contextos y lógica transversal leen/escriben aquí, no contra `shared/data`.
- `interfaces/**/**.data.js`: solo datos o configuración local de esa vista. No deben exponer acceso compartido de dominio ni convertirse en API pública de la app.
- `interfaces/**/**.logic.js` y `components/**`: no deben importar datasets mock crudos; consumen repositorios o utilidades puramente presentacionales.

## Objetivo
Evitar que las pantallas dependan del sitio físico donde hoy viven los mocks y dejar claro que el origen actual es temporal.

Cuando exista backend real, cambiaremos la implementación dentro de `shared/repositories` sin rehacer imports en las vistas.
