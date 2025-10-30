## Se consistente

-Siempre tienes que ser consistente. Si hay un elemento que vayas a reutilizar, su estilo y funcionalidad debe ser el mismo tio. 
-No puedes hacer que cuando te pida crear un componente una interfaz o componente nuevo y pongas un elemento que ya estaba en otra interfaz y haga su misma funcionalidad lo ignores y pases olimpicamente de como estaba implementado originalmente.


## Las interfaces

- Cada interfaz tiene sus jsx para montar la estructura, sus css para estilos propios y sus js para llamadas a la API y para datos de prueba.
- Debe seguir la estructura de tres columnas cuando te lo pida.
- Debe importarse desde src\shared\styles\ThreeColumnLayout.module.css
- Las interfaces deben respetar los limites y estilos que marca este estilo y nunca sobrepasarlos

## Tecnologias que puedes usar

- Usa tailwindCSS para estilos sencillos. Para estilos mas complejos, usa el css normal.

## Aspectos de la estructura del proyecto

- La carpeta app inicializa la app, muestra la interfaz inicial y maneja las rutas.
- Aquellos elementos que se requieran para varias interfaces iran en la carpeta shared.
- Aquellos elementos compuestos de elementos más pequeños que requieren su reutilización irá en la carpeta components. Te avisaré n todo caso
- La carpeta de components tiene una estructura similar a la de interfaces.
- Las interfaces no pueden importar elementos de otras interfaces.

## Cuando vayas a dar una respuesta o corregir codigo.

- Explica de forma clara, extendida y sencilla de entender todos los cambios que has hecho.
- Documenta todo el código que añadas/modifiques explicando que papel cumple.

## Consistencia

- Cada vez que añadas a una interfaz un elemento que ya se ha usado en otra, tienes que copiar su estilo tal cual estaba en la interfaz original sin importarlo.
- Respecto al primer punto, este elemento puede ser un nuevo componente que añadir. Yo te avisaré si lo és realmente y tendrás que transformarlo en un nuevo componente que las interfaces tengan que importar y usar.