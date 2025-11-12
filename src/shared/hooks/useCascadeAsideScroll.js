/**
 * Conserva la firma del hook que antes fijaba el aside, pero sin reintroducir
 * la clase `threeColumnAsidePinned` responsable del salto brusco que el usuario
 * detectó al desplazarse.
 *
 * Al mantener la función vacía garantizamos que todas las vistas sigan
 * importando el hook sin romper sus dependencias, mientras el aside vuelve a
 * desplazarse de forma natural junto a la columna principal.
 */
export function useCascadeAsideScroll() {}
