# Bloque 1 — Capa de datos y fuente única de verdad

Este bloque ejecuta exactamente estas mejoras y solo estas mejoras:

1. **Cerrar el acceso público a perfiles, listas, notificaciones y foros a través de repositorios compartidos**:
   - `app/`, `interfaces/` y `components/` dejarán de importar `shared/data/profiles`, `shared/data/lists`, `shared/data/notifications` o `interfaces/Foros/data` como fuente pública.
   - Se consumirán repositorios/servicios compartidos desde `src/shared/repositories`.

2. **Formalizar una capa de normalización de schemas mock** para los dominios que usa este bloque:
   - perfiles
   - posts
   - comentarios
   - listas
   - notificaciones

3. **Aplicar la normalización al exportar datasets compartidos**, de modo que los consumidores reciban datos coherentes desde la capa compartida.

4. **Centralizar la hidratación repetida de perfiles/comentarios/posts** en utilidades compartidas para reducir duplicación en los datasets.

5. **Actualizar consumidores existentes** para que usen la nueva frontera pública sin cambiar el comportamiento funcional esperado de la app.
