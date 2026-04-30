# Política de Scaffold para pantallas de 3 columnas

## Regla general (obligatoria)

Todas las vistas de 3 columnas deben usar `AppThreeColumnScreen` como única fuente de verdad para:

- `layoutStyles.page`
- `layoutStyles.layout`
- `layoutStyles.contentRegion`
- `AppThreeColumnScreen.module.css` (`threeColumnLayout`, `threeColumnMain`, `threeColumnAside`, `threeColumnAsideInner`)

Esto evita divergencias de scroll/sticky/anchos entre interfaces.

## Excepciones documentadas (temporales)

Solo se permiten montajes manuales cuando exista una razón técnica explícita:

1. **`Explore` y sus variantes**  
   Mantienen composición propia por diferencias de navegación/rail específico de explore.
2. **`Profile`**  
   Tiene doble cascarón condicional (perfil encontrado/no encontrado) y modales acoplados al layout actual.
3. **`FeedDetailPanel` con `withThreeColumnLayout`**  
   Reutiliza estructura embebida para abrir detalle fuera de rutas estándar.

Si una excepción deja de ser necesaria, debe migrarse a `AppThreeColumnScreen`.
