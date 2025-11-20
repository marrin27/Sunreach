## Se consistente

-Siempre tienes que ser consistente. Si hay un elemento que vayas a reutilizar, su estilo y funcionalidad debe ser el mismo tio.
-No puedes hacer que cuando te pida crear un componente una interfaz o componente nuevo y pongas un elemento que ya estaba en otra interfaz y haga su misma funcionalidad lo ignores y pases olimpicamente de como estaba implementado originalmente.

## Las interfaces

* Cada interfaz tiene sus jsx para montar la estructura, sus css para estilos propios y sus js para llamadas a la API y para datos de prueba.
* Debe seguir la estructura de tres columnas cuando te lo pida.
* Debe importarse desde src\shared\styles\ThreeColumnLayout.module.css
* Las interfaces deben respetar los limites y estilos que marca este estilo y nunca sobrepasarlos

## Tecnologias que puedes usar

* Usa tailwindCSS para estilos sencillos. Para estilos mas complejos, usa el css normal.

## Aspectos de la estructura del proyecto

* La carpeta app inicializa la app, muestra la interfaz inicial y maneja las rutas.
* Aquellos elementos que se requieran para varias interfaces iran en la carpeta shared.
* Aquellos elementos compuestos de elementos más pequeños que requieren su reutilización irá en la carpeta components. Te avisaré n todo caso
* La carpeta de components tiene una estructura similar a la de interfaces.
* Las interfaces no pueden importar elementos de otras interfaces.

## Cuando vayas a dar una respuesta o corregir codigo.

* Explica de forma clara, extendida y sencilla de entender todos los cambios que has hecho.
* Documenta todo el código que añadas/modifiques explicando que papel cumple.

## Consistencia

* Cada vez que añadas a una interfaz un elemento que ya se ha usado en otra, tienes que copiar su estilo tal cual estaba en la interfaz original sin importarlo.
* Respecto al primer punto, este elemento puede ser un nuevo componente que añadir. Yo te avisaré si lo és realmente y tendrás que transformarlo en un nuevo componente que las interfaces tengan que importar y usar.

## PostDetailPanel y posts

* Siempre que en una interfaz presentes un listado de posts dentro de la columna principal, al seleccionar uno debe abrirse el `PostDetailPanel` ocupando toda esa columna, igual que en las vistas existentes.
* Si la interfaz muestra comentarios que pertenecen a publicaciones existentes, al seleccionar cualquier comentario se debe navegar al `PostDetailPanel` de ese post con el comentario enfocado como si se hubiese abierto desde la noticia original.

## Sistema de layout y scroll (NUEVO)

* **No sobrescribas `height`, `overflow` ni `min-height`** en el nodo que combine las clases `page`, `layout` o **especialmente** `contentRegion`.
* `contentRegion` es el **único contenedor de scroll** del layout. Cualquier regla que cambie su comportamiento rompe el sidebar sticky, el alto del main y la columna aside.
* Si una interfaz necesita un scroll interno, debe crearse **un contenedor hijo dedicado** (por ejemplo: `feedTimeline`, `followingTimeline`). Ese contenedor sí puede llevar `overflow-y: auto`.
* Las interfaces deben mantener `min-height: 0` en todos los elementos intermedios entre `contentRegion` y el contenedor que haga scroll.

## Tres columnas (NUEVO)

* El ancho de la columna principal lo determina `ThreeColumnLayout.module.css`. **Nunca** añadas `max-width`, `width` fijos o restricciones que contradigan este sistema dentro del main.
* Si necesitas un card (como el feed de Inicio), el card va **dentro** de la columna principal, nunca modificando el contenedor del grid.
* El aside funciona con `position: sticky`. Esto solo funciona si los padres **no** rompen el contexto de scroll. Evita `overflow: hidden/visible`, `height: auto` o `position: relative` innecesarios en ancestros del aside.

## Reglas estrictas para evitar regresiones (NUEVO)

* Prohibido: añadir `overflow: visible`, `height: auto`, `overflow: hidden` o `min-height: auto` al nodo donde vive `contentRegion`.
* Prohibido: mover el `ref` de scroll al nodo equivocado. Siempre debe ir en un contenedor hijo dedicado.
* Prohibido: recolocar manualmente la altura de los main panels si ya existe un card estructural.
* Obligatorio: replicar el patrón de Inicio para vistas con scroll interno.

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

