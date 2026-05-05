/**
 * Frontera de módulos Home:
 * - `Home.page.jsx`: solo render/UI composition + providers.
 * - `hooks/`: estado de dominio, side-effects y handlers.
 * - `adapters/`: contratos de comportamiento del feed.
 * - `routing/`: navegacion local con snapshot de Home.
 * - `feature-data/`: fuentes de datos, API, selectores y publicación.
 *
 * Regla de mantenimiento: no mover lógica de negocio de vuelta a `Home.page.jsx`.
 */
export { default } from "./Home.page";
