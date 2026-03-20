# shared/repositories

Esta carpeta define la **frontera de acceso a datos de dominio** que consume el frontend.

## Regla
- La UI, hooks de pantalla y lógica transversal consumen `shared/repositories`.
- `shared/data` contiene el backend simulado actual: payloads mock, normalización e hidratación necesarias para construir esos payloads.
- Cuando exista backend real, la implementación de estos repositorios podrá cambiar sin obligar a mover imports en las vistas.

## Objetivo
Evitar que las pantallas dependan del sitio físico donde hoy viven los mocks y dejar claro que el origen actual es temporal.
