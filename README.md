## Se consistente

- Siempre tienes que ser consistente. Si hay un elemento que vayas a reutilizar, su estilo y funcionalidad debe ser el mismo.
- No puedes ignorar cómo está implementado un elemento existente si lo vuelves a usar en otra interfaz o componente.

## Las interfaces

- Cada interfaz tiene su propio JSX, CSS module y archivo JS para datos o llamadas API simuladas.
- Debe seguir la estructura de tres columnas cuando se pida.
- Siempre debe importarse `ThreeColumnLayout.module.css`.
- Las interfaces deben respetar los límites del layout y no romperlos.

## Tecnologías

- Usa TailwindCSS para estilos simples.
- Usa CSS normal para estilos complejos o detallados.

## Estructura del proyecto

- `/app`: inicializa la app, rutas y vista inicial.
- `/shared`: elementos compartidos por varias interfaces.
- `/components`: piezas reutilizables más complejas.
- Las interfaces nunca importan código de otras interfaces.

## Al corregir código o implementar algo nuevo

- Explica de forma clara y detallada los cambios realizados.
- Documenta el código añadido o modificado explicando su papel.

## Consistencia visual y funcional

- Si un elemento visual ya aparece en otra interfaz, copia su estilo tal cual.
- Si debe convertirse en componente reusable, se avisará y debe moverse a `/components`.

## Guía para futuras reestructuraciones (parts + CSS por archivo)

Cuando se reestructure una interfaz o componente grande (por ejemplo feeds, comments o detailPanel), usa este patrón para evitar regresiones:

1. **Cada `parts/*.jsx` tiene su `parts/*.module.css` asociado**
   - Si existe `parts/Foo.jsx`, debe existir `parts/Foo.module.css`.
   - `Foo.jsx` solo consume clases de `Foo.module.css` para estilos propios del part.

2. **El CSS central solo define base compartida y contrato**
   - El CSS central (ej. `FeedItemCard.module.css`) contiene layout común, tokens, slots y clases compartidas.
   - No metas en el CSS central microajustes de un part concreto si ya vive en `parts/`.

3. **Sin nombres legacy ni alias ambiguos**
   - Mantén un contrato único de clases (`card`, `menuWrapper`, `headerClasses.*`, etc.).
   - Evita reintroducir nombres antiguos o duplicados para “compatibilidad” si la migración es new-only.

4. **Responsabilidades claras por nivel**
   - `*.config.js`: mapea datos y clases del contrato.
   - `parts/*.jsx`: render de cada bloque.
   - `parts/*.module.css`: estilo local del bloque.
   - CSS central: estructura común entre tipos (post/opinion).

5. **Checklist antes de cerrar una reestructuración**
   - ¿Cada JSX en `parts/` tiene su CSS propio?
   - ¿El CSS central no absorbió estilos locales de un part?
   - ¿Post y Opinion comparten base visual y solo cambian contenido específico?
   - ¿Se mantiene navegación de perfil (avatar + nombre) y estados hover/focus?
   - ¿No se introdujo prop drilling largo (preferir contexto en `shared/contexts`)?

## PostDetailPanel y posts

- Siempre que haya un listado de posts en la columna principal, al seleccionar uno debe abrirse `PostDetailPanel` ocupando toda la columna.
- Seleccionar un comentario debe abrir el `PostDetailPanel` con el comentario enfocado.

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

### Si necesita scroll propio (como PostDetailPanel):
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
