## Las interfaces

- Cada interfaz tiene sus jsx para montar la estructura, sus css para estilos propios y sus js para llamadas a la API.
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
- Documenta todo el codigo que añadas/modifiques explicando que papel cumple.