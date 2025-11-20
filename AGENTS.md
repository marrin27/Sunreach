# AGENTS.md — Versión Reestructurada

## 1. Principio General: Consistencia Absoluta

El sistema debe mantener una coherencia total en todos sus elementos visuales y funcionales.  
Cuando una interfaz reutilice un elemento existente:

- Se debe replicar su estilo exactamente como aparece en la interfaz original.  
- No se importa directamente desde otra interfaz.  
- Si el elemento debe convertirse en un componente real, se indicará explícitamente y se trasladará a la carpeta `components/`, donde adquirirá su estructura formal.

El objetivo es preservar el comportamiento uniforme de la aplicación en todas sus vistas.

---

## 2. Estructura de las Interfaces

Cada interfaz debe dividirse de forma estricta en tres archivos:

1. **`.jsx`** — Estructura y renderizado.
2. **`.css`** — Estilos específicos de la interfaz.
3. **`.js`** — Lógica de datos, llamadas API y datos de prueba.

Reglas adicionales:

- Las interfaces que usen las tres columnas deben importar:  
  `src/shared/styles/ThreeColumnLayout.module.css`.
- No se deben superar los límites de ancho ni las reglas definidas por dicho layout.
- Las interfaces **no pueden importar elementos desde otras interfaces**.
- Los elementos compartidos van en `shared/`.  
- Los elementos compuestos y reutilizables van en `components/` y mantienen la misma estructura que las interfaces.

---

## 3. Tecnologías Permitidas

- **TailwindCSS**: para estilos simples, utilitarios y de rápida aplicación.
- **CSS tradicional**: para composiciones complejas, layouts y casos donde Tailwind no sea suficiente.

---

## 4. Estructura del Proyecto

- `app/`  
  Inicializa la aplicación, muestra la interfaz inicial y gestiona el sistema de rutas.

- `shared/`  
  Almacena elementos reutilizables entre distintas vistas (estilos comunes, hooks, utilities, layouts globales).

- `components/`  
  Contiene componentes reutilizables compuestos por elementos más pequeños.  
  Se utilizará esta carpeta únicamente cuando se confirme que un elemento será reutilizado en distintas interfaces.

- Las interfaces jamás deben importarse entre sí.

---

## 5. Normas para Respuestas y Correcciones de Código

Cuando se entregue o modifique código:

- Se debe explicar con claridad todo cambio realizado.
- El nuevo código debe venir documentado internamente, detallando la función de cada pieza añadida o modificada.

---

## 6. PostDetailPanel y Gestión de Posts

Toda interfaz que presente una lista de publicaciones en la columna principal debe cumplir lo siguiente:

- Al seleccionar un post, se debe abrir el `PostDetailPanel`, ocupando **toda** la columna principal.
- Si la interfaz muestra comentarios pertenecientes a publicaciones:
  - Seleccionar cualquier comentario debe navegar al `PostDetailPanel` de su publicación original.
  - El comentario debe aparecer enfocado igual que si se hubiese abierto desde la vista de la noticia.

---

## 7. Sistema de Layout y Scroll

### 7.1. Contenedor de Scroll Único

`contentRegion` es **el único contenedor con scroll permitido**.

Queda prohibido modificar en dicho nodo:

- `height`
- `overflow`
- `min-height`

Alterar estos valores rompe:

- El sidebar sticky
- El comportamiento del main
- La columna aside

### 7.2. Scroll Interno de una Interfaz

Si una vista requiere su propio scroll interno:

- Debe crearse un **contenedor hijo dedicado**, como `feedTimeline` o `followingTimeline`.
- Ese contenedor sí puede usar `overflow-y: auto`.
- Todos los elementos situados entre `contentRegion` y ese contenedor deben incluir `min-height: 0` para permitir que el scroll funcione correctamente.

---

## 8. Sistema de Tres Columnas

### 8.1. Columna Principal

- El ancho viene determinado por `ThreeColumnLayout.module.css`.
- No se permiten:
  - `width` fijos
  - `max-width`
  - Restricciones que contradigan el sistema de tres columnas.

### 8.2. Cards

- Los cards deben colocarse **dentro** de la columna principal.
- Nunca deben modificar la estructura del grid original.

### 8.3. Aside Sticky

El aside funciona con `position: sticky`.  
Para que no se rompa su comportamiento:

- Evitar en los elementos padre:
  - `overflow: hidden`
  - `overflow: visible`
  - `height: auto`
  - `position: relative` innecesarios

---

## 9. Reglas Estrictas para Evitar Regresiones

- Prohibido añadir a `contentRegion`:
  - `overflow: visible`
  - `overflow: hidden`
  - `height: auto`
  - `min-height: auto`
- Prohibido mover el `ref` de scroll al nodo incorrecto.  
  Siempre debe vivir en un contenedor hijo dedicado.
- Prohibido manipular manualmente la altura del panel principal si ya existe un card estructural.
- Obligatorio replicar exactamente el patrón de Inicio para cualquier vista que requiera scroll interno.

---

## 10. Recordatorios y Reglas Específicas

### 10.1. Interfaz de Listas

- No debe incluir cabeceras descriptivas ni botones antes del grid.  
  Se entra directamente al listado.
- La información textual (nombre, autor/privacidad, número de posts):
  - Va **fuera** de la miniatura.
  - No se muestran descripciones ni etiquetas en listas ajenas.
- El diseño del listado sigue el patrón de posts/trends:
  - Sin tarjetas
  - Solo separadores
  - Miniatura + texto como un único objetivo interactivo
  - Efecto hover aplicado al conjunto
- La miniatura debe tener suficiente altura para mostrar contenido realista.
- Deben minimizarse huecos y separadores para aprovechar la columna principal.
- Los datos de prueba deben incluir:
  - Posts largos
  - Posts cortos
  - Publicaciones con imágenes
  - Publicaciones sin imágenes

### 10.2. Detalle de Listas

- Ocupa toda la columna principal.
- Implementado en `ListDetail`.
- Sigue el patrón de `TrendDetail`:
  - Cabecera fija
  - Sin adornos adicionales
  - Fondo limpio y sin márgenes inesperados
- Metadatos permitidos:
  - Creador
  - Visibilidad (Pública/Privada)
  - Número de posts  
  Sin prefijos, chips ni etiquetas adicionales.

### 10.3. Sidebar

Excepto en Explore, el aside debe incluir siempre:

- Buscador
- Tendencias
- Fuentes destacadas

Se deben reutilizar exactamente los estilos existentes.

### 10.4. Navegación General

- Cuando se creen nuevas secciones navegables:
  - Actualizar el manejador del sidebar
  - Asegurar que la transición a la nueva vista funciona
  - Guardar el estado antes de salir
