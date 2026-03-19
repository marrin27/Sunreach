# Bloque 2 — Estructura de módulos y nomenclatura predecible

Este bloque ejecuta exactamente estas mejoras y solo estas mejoras:

1. **Renombrar entrypoints visuales ambiguos de submódulos a `*.page.jsx`** cuando actúan como composición principal de una pantalla o subpantalla:
   - `src/interfaces/Foros/ForumDetail/ForumDetail.jsx` → `ForumDetail.page.jsx`
   - `src/interfaces/Listas/ListDetail/ListDetail.jsx` → `ListDetail.page.jsx`
   - `src/interfaces/Explore/SearchResults/SearchResults.jsx` → `SearchResults.page.jsx`

2. **Renombrar helpers ambiguos a `*.helpers.js`** cuando el archivo no es el controller principal del módulo sino un conjunto de builders/utilidades:
   - `src/components/modals/NewsComposerModal/NewsComposerModal.js` → `NewsComposerModal.helpers.js`
   - `src/interfaces/Listas/Listas.logic.js` → `Listas.helpers.js`
   - `src/interfaces/Listas/listActions.js` → `listActions.helpers.js`

3. **Actualizar las fronteras públicas (`index.js`) y sus comentarios** para que el contrato del módulo refleje los nuevos nombres reales de archivo.

4. **Actualizar imports, tests y consumidores existentes** para que toda la app use la nueva nomenclatura sin cambiar el comportamiento funcional.
