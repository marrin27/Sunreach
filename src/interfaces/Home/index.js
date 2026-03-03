/**
 * Frontera de módulos Home:
 * - `Home.page.jsx`: solo render/UI composition + providers.
 * - `logic/`: estado de dominio, side-effects y handlers.
 * - `data/`: fuentes de datos, API, selectores y publicación.
 *
 * Regla de mantenimiento: no mover lógica de negocio de vuelta a `Home.page.jsx`.
 */
export { default } from "./Home.page";
