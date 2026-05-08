## Be consistent

- You must always be consistent. If there is an element you are going to reuse, its style and functionality must be the same.
- You cannot ignore how an existing element is implemented if you reuse it in another interface or component.

## The interfaces

- Each interface has its own JSX, CSS module, and JS file for data or simulated API calls.
- It must follow the three-column structure when requested.
- It must always import `ThreeColumnLayout.module.css`.
- Interfaces must respect the layout limits and not break them.

## Technologies

- Use TailwindCSS for simple styles.
- Use normal CSS for complex or detailed styles.

## Project structure

- `/app`: initializes the app, routes, and initial view.
- `/shared`: elements shared by multiple interfaces.
- `/components`: more complex reusable pieces.
- Interfaces never import code from other interfaces.

## When correcting code or implementing something new

- Explain changes clearly and in detail.
- Document the added or modified code explaining its role.

## Visual and functional consistency

- If a visual element already appears in another interface, copy its style as is.
- If it must be converted into a reusable component, it will be notified and must be moved to `/components`.

## Guide for future restructurings (parts + CSS per file)

When restructuring a large interface or component (for example feeds, comments, or detailPanel), use this pattern to avoid regressions:

1. **Each `parts/*.jsx` has its associated `parts/*.module.css`**
   - If `parts/Foo.jsx` exists, `parts/Foo.module.css` must exist.
   - `Foo.jsx` only consumes classes from `Foo.module.css` for styles specific to the part.

2. **The central CSS only defines shared base and contract**
   - The central CSS (e.g., `FeedItemCard.module.css`) contains common layout, tokens, slots, and shared classes.
   - Do not put micro-adjustments of a specific part into the central CSS if it already lives in `parts/`.

3. **No legacy names or ambiguous aliases**
   - Maintain a unique contract of classes (`card`, `menuWrapper`, `headerClasses.*`, etc.).
   - Avoid reintroducing old names or duplicates for "compatibility" if the migration is new-only.

4. **Responsabilidades claras por nivel**
   - `*.config.js`: mapea datos y clases del contrato.
   - `parts/*.jsx`: render de cada bloque.
   - `parts/*.module.css`: estilo local del bloque.
   - CSS central: estructura común entre tipos (news/opinion).

5. **Checklist antes de cerrar una reestructuración**
   - ¿Cada JSX en `parts/` tiene su CSS propio?
   - ¿El CSS central no absorbió estilos locales de un part?
   - ¿News y Opinion comparten base visual y solo cambian contenido específico?
   - ¿Se mantiene navegación de perfil (avatar + nombre) y estados hover/focus?
   - ¿No se introdujo prop drilling largo (preferir contexto en `shared/contexts`)?

## NewsDetailPanel y news

- Siempre que haya un listado de news en la columna principal, al seleccionar uno debe abrirse `NewsDetailPanel` ocupando toda la columna.
- Seleccionar un comentario debe abrir el `NewsDetailPanel` con el comentario enfocado.

## Sistema de layout y scroll (NUEVO)

- `contentRegion` es el **único contenedor con scroll real**.
- Nunca añadas `height`, `overflow`, o `min-height` en `page`, `layout` o `contentRegion`.
- Si una interfaz necesita scroll interno, debe crear un contenedor hijo dedicado (ej. `feedTimeline`).
- Entre `contentRegion` y cualquier scroll interno deben existir nodos con:
  - `min-height: 0`
  - `overflow: visible`
  - `flex: 1`
  - `display: flex; flex-direction: column`

## Tres columnas (NUEVO)

- El ancho lo determina `ThreeColumnLayout.module.css`.
- No añadas restricciones de ancho/alto en la columna principal.
- Los feeds o tarjetas van dentro del main, nunca modificando el grid.
- El aside es sticky y solo funciona si ningún padre impone overflow o height incorrectos.

## Reglas estrictas para evitar regresiones

- Prohibido modificar overflow/height de `contentRegion`.
- Prohibido mover el ref de scroll al nodo equivocado.
- Prohibido ajustar manualmente alturas de panels.
- Obligatorio replicar el patrón de Inicio para vistas con scroll interno.

## Cirugía de Sticky Headers (NUEVO)

### Para que cualquier header sea fijo:
```css
position: sticky;
top: var(--layout-offset, 0px);
z-index: 10;
background: #fff;
```

### Para que funcione:
- No debe haber `overflow: hidden` ni `overflow-y: auto` entre el header y `contentRegion`.
- No debe haber `height: 100%` bloqueando el flujo.
- Todos los contenedores intermedios deben tener:
```css
min-height: 0;
overflow: visible;
flex: 1;
display: flex;
flex-direction: column;
```

### Patrón correcto:
```
contentRegion (scroll real)
 └─ main
     └─ card/section
         ├─ stickyHeader
         └─ scrollableArea (opcional)
```

### Patrón incorrecto:
```
contentRegion
 └─ main
     └─ card
         └─ overflow-y: auto  ← rompe sticky
             └─ stickyHeader
```

## Cirugía para interfaces nuevas

1. Estructura base:
```jsx
<div className={page}>
  <div className={layout}>
    <NavigationSidebar />
    <div className={`${contentRegion} ${threeColumnLayout}`}>
      <div className={threeColumnMain}>...</div>
      <aside className={threeColumnAside}>...</aside>
    </div>
  </div>
</div>
```

2. Dentro del main:
- `min-height: 0`
- `overflow: visible`
- Nunca height fijo

3. Sticky header:
```css
.myStickyHeader {
  position: sticky;
  top: var(--layout-offset, 0px);
  background: #fff;
  z-index: 10;
}
```

4. Checklist:
- ¿Hay overflow intermedio?
- ¿El sticky es hijo del scroll real?
- ¿Hay min-height:0 en los padres?

## Cirugía para componentes nuevos

### Si necesita scroll propio (como NewsDetailPanel):
```jsx
<div className={panel}>
  <header className={panelHeader}></header>
  <div className={panelScroll}></div>
</div>
```

CSS:
```css
.panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.panelHeader {
  position: sticky;
  top: 0;
}

.panelScroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}
```

### Si depende del scroll global (Explore, Historial, SearchResults):
- No debe tener scroll propio.
- Usa `top: var(--layout-offset)`.

## Resumen final

Si un sticky no funciona:
- Hay un overflow incorrecto.
- Hay un height incorrecto.
- El sticky no está en el árbol del scroll real.

Siguiendo estas reglas, cualquier interfaz o componente tendrá sticky headers funcionales sin romper el layout.
