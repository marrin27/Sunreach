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
- La lista de comentarios se construye en `PostDetailPanel`; `PostComments` solo se encarga del hilo seleccionado.

## Recordatorios del usuario

* En la interfaz de Listas no debe haber cabeceras descriptivas con botones antes del grid: se entra directamente al listado.
* Nunca modifiques los límites de ancho/espaciado definidos por `ThreeColumnLayout.module.css`; la columna principal debe aprovecharlos sin sobrescribirlos.
* El aside de todas las vistas (excepto Explore) debe mantener los mismos bloques que el resto (buscador, tendencias, fuentes destacadas) y reutilizar sus estilos base.
* En Listas la información textual (nombre, autor/privacidad, conteo) va fuera del recuadro de previsualización. No se muestra la descripción ni etiquetas de visibilidad en listas ajenas.
* Cuando añadas nuevas secciones navegables (como Listas) recuerda actualizar el manejador del sidebar de Inicio para que todas las entradas compatibles cambien de vista al hacer clic y se guarde el estado antes de salir.
* La vista detallada de Listas debe ocupar toda la columna principal igual que TrendDetail y se implementa en el componente `ListDetail` con el mismo patrón de cabecera fija, descripción y listado.
* Las listas del overview se maquetan como los posts/trend items: sin tarjetas ni bordes decorativos, solo separadores. La miniatura y la información forman un único objetivo interactivo con el efecto hover aplicado al conjunto.
* El TrendPanel de cada interfaz (salvo Explore) debe reutilizar el contenido completo que ya existe en otras vistas; nunca debe quedar vacío.
* Los datos de prueba que añadas a nuevas interfaces deben incluir suficientes filas para probar el scroll de esa vista.
* En la interfaz de Listas evita dejar huecos grandes: minimiza los márgenes y separadores para que el main quede aprovechado al máximo.
* La información textual de cada lista se sitúa encima de la miniatura y ambos forman un único objetivo interactivo; la miniatura debe ganar altura para mostrar contenido realista.
* El detalle de listas replica el cascarón de TrendDetail: cabecera fija sin cromados extra, fondo limpio y sin márgenes inesperados.
* En los metadatos de las listas solo se muestran creador, visibilidad (Pública/Privada) y número de posts, sin prefijos ni chips.
* Los datos simulados deben mezclar posts largos y cortos, con y sin imágenes, para validar el scroll y las miniaturas amplias.
* Las vistas de Listas deben aprovechar toda la columna principal: márgenes y rellenos al mínimo imprescindible y sin dejar huecos grandes.
* El encabezado del detalle de listas debe permanecer fijo durante el scroll igual que TrendDetail; evita cualquier overflow o padding extra que lo desancle.


---

# 5. Consistencia de Datos del Backend Simulado (Nuevo)

Todo dato usado en cualquier vista debe provenir o estar reflejado en el backend simulado:

- Perfiles reales y únicos en `profiles.js`
- Posts siguiendo el modelo global de posts (sin createdAt, sin time)
- Comentarios siguiendo el modelo único
- Tendencias solo con handles existentes
- Listas solo con creadores reales
- Siguiendo y Sugerencias solo con perfiles existentes

Ninguna vista puede inventar entidades no registradas.

---

# 6. Estructura Única para Perfiles (Nuevo)

Cada perfil debe contener siempre:

```
id,
displayName,
handle,
initials,
avatarUrl,
avatarColor,
coverImage,
coverAlt,
bio,
location,
website,
joined,
stats: {
  following,
  followers,
  posts,
  highlights,
},
highlights,
mutualConnections,
recommendedProfiles,
timeline
```

---

# 7. Estructura Única para Posts (Nuevo)

Posts deben incluir:

```
id,
displayName,
handle,
initials,
avatarUrl,
tone,
text,
postedAt, // obligatorio
media,
stats: {
  replies,
  retweets,
  likes,
  dislikes,
  views
},
comments,
attachments: {
  media,
  links
}
```

Prohibido: `createdAt`, `time`, `minutesAgo`.

---

# 8. Estructura Única para Comentarios (Nuevo)

```
id,
displayName,
handle,
initials,
avatarUrl,
text,
postedAt,
likes,
dislikes,
replies
```

---

# 9. Reglas para Identidades (Nuevo)

- Ningún handle puede repetirse.
- Ningún perfil puede declararse fuera de `profiles.js`.
- Cualquier dato nuevo debe añadirse primero al backend simulado.

---

# 10. Reglas Globales de Integración (Nuevo)

- Cualquier vista que abra un perfil debe cargarlo desde `profiles.js`.
- Explore, Search, Listas, Siguiendo, Historial solo pueden usar perfiles reales.
- Nunca duplicar atributos de perfil dentro de otras vistas.

---

# 11. Reglas de Navegación y Layout (Nuevo)

- Aside presente en todas las vistas excepto Explore.
- TrendPanel siempre con datos reales.
- Tres columnas sin romper límites ni paddings estructurales.

---

# 12. Reglas para Datos Mock (Nuevo)

- Suficientes filas para scroll.
- Mezcla de posts largos, cortos, con y sin imágenes.
- Imágenes realistas.
- Sin identidades inventadas.
- Estructura estricta.

---

# Recordatorio adicional

- No añadir etiquetas o textos explicativos nuevos a menos que el usuario lo solicite de forma explícita.
- Evitar el uso de estilos de “carta” en modales o composiciones nuevas; mantener superficies lisas y consistentes con el compositor de PostDetailPanel.
- Al crear compositores (incluidos modales), replica la estructura y comportamiento del compositor de PostDetailPanel: línea separadora pegada al campo, crecimiento automático del textarea y acciones alineadas.
