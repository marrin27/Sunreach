# Bloque 3 — Navegación y estado de retorno más legibles

Este bloque ejecuta exactamente estas mejoras y solo estas mejoras:

1. **Separar `src/app/router/routeHelpers.js` por responsabilidad** en dos módulos enfocados:
   - un módulo para helpers de rutas de detalle/feed/media
   - un módulo para helpers de vistas/secciones/búsqueda/tabs
   Manteniendo `routeHelpers.js` como agregador público para no romper el contrato existente.

2. **Mover la compatibilidad legacy de `src/shared/navigation/feedNavigationContract.js` a un módulo explícito** para que la reconstrucción de rutas antiguas y la normalización de metadatos legacy no queden mezcladas con el contrato principal.

3. **Actualizar imports y tests cercanos al dominio** para que usen los nuevos módulos enfocados allí donde aporta claridad, sin cambiar el comportamiento funcional.
