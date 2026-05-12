# Mejoras y Roadmap para App Noticias

Este documento recopila sugerencias de mejora para la aplicación "app_noticias", basadas en una revisión general del código, configuración, arquitectura y mejores prácticas. Las mejoras están clasificadas por categorías y priorizadas para facilitar la implementación. No todas son críticas, pero pueden elevar la calidad, mantenibilidad y escalabilidad del proyecto.

El proyecto sigue una estructura modular sólida y reglas de consistencia estrictas (ver `AGENTS.md`), por lo que las sugerencias respetan estos principios.

## Estado Actual
- **Servidor de desarrollo**: Funciona correctamente (Next.js 16 listo en localhost:3000).
- **Tests**: Suite robusta con 58 suites y 255 tests pasados, sin fallos.
- **Dependencias**: Actualizadas (Next.js 16, React 19).
- **Arquitectura**: Modular, con separación clara entre interfaces, componentes y lógica.

## 1. Calidad del Código y Herramientas de Desarrollo
- **Agregar ESLint y Prettier**: Actualmente no hay ESLint configurado (solo scripts personalizados de lint). Instalar y configurar ESLint con reglas estándar de React/Next.js (ej. `eslint-config-next`) y Prettier para formateo automático. Esto mejoraría la consistencia del código, detectaría errores comunes y facilitaría colaboraciones. Agregar scripts como `"lint:fix": "eslint . --fix"` y `"format": "prettier --write ."` en `package.json`.
- **Migración gradual a TypeScript**: El proyecto usa JavaScript puro, lo cual está bien, pero TypeScript añadiría type safety, mejor autocompletado y menos bugs en runtime. Comenzar por archivos clave como componentes reutilizables o hooks. Actualizar `jsconfig.json` a `tsconfig.json` y agregar dependencias como `@types/react`.
- **Mejorar configuración de Jest**: Los tests parecen estar bien configurados, pero agregar más cobertura (actualmente veo algunos tests, pero verificar si cubren al menos el 80% de líneas/función). Integrar herramientas como `jest-coverage-badges` para visualizar cobertura en CI.

## 2. Rendimiento y Optimización
- **Lazy Loading y Code Splitting**: Usar `React.lazy()` y `Suspense` para cargar componentes pesados (ej. modales grandes o feeds) solo cuando se necesiten. Next.js ya soporta esto, pero revisa rutas dinámicas como `/news/[newsId]` para optimizar bundles.
- **Memoización**: En componentes que renderizan listas grandes (feeds, notificaciones), usar `React.memo`, `useMemo` y `useCallback` para evitar re-renders innecesarios. Especialmente en `FeedItemCard` o componentes de scroll infinito.
- **Optimización de Imágenes y Assets**: Si hay imágenes en `public/` o mock data, usar Next.js `<Image>` component para lazy loading y formatos modernos (WebP). Comprimir assets estáticos.
- **Bundle Analysis**: Agregar `webpack-bundle-analyzer` para identificar paquetes grandes y optimizar dependencias.

## 3. Seguridad y Dependencias
- **Auditoría de Dependencias**: Ejecutar `npm audit` regularmente y actualizar vulnerabilidades. Dependencias como `next` y `react` están actualizadas, pero revisar si hay CVEs en devDependencies (ej. Jest). Usar herramientas como `npm-check-updates` para mantener versiones al día.
- **Configuración de Seguridad en Next.js**: Agregar headers de seguridad en `next.config.js` (ej. CSP, HSTS) y revisar si se exponen datos sensibles en mock data (aunque sea simulado).
- **Validación de Inputs**: En formularios (ej. login, composer modales), agregar validación robusta para prevenir XSS o inyecciones, usando bibliotecas como `zod` o `yup`.

## 4. Experiencia de Usuario (UX) y Accesibilidad
- **Mejorar Accesibilidad**: Según `docs/ACCESSIBILITY.md`, agregar más atributos ARIA, soporte para navegación por teclado y pruebas con herramientas como Lighthouse o axe-core. Verificar contraste de colores y tamaños de toque en móviles.
- **Internacionalización (i18n)**: El setup en `src/i18n/` está bien, pero completar traducciones faltantes y agregar soporte para RTL (si aplica). Usar `next-intl` para routing internacionalizado.
- **Responsive Design**: Revisar layouts en móviles (ej. `ThreeColumnLayout.module.css`) para asegurar que el aside y main se adapten bien. Probar con herramientas como BrowserStack.
- **Feedback y Estados de Carga**: Agregar skeletons o spinners en feeds y modales para mejorar la percepción de velocidad.

## 5. Arquitectura y Estado
- **Manejo de Estado**: Actualmente usa Context API, lo cual es simple. Si el estado crece (ej. en feeds complejos), considerar Zustand o Redux Toolkit para mejor escalabilidad, manteniendo la regla de "ubicación por mínimo subárbol común" de `AGENTS.md`.
- **Estructura Modular**: Seguir las reglas de `AGENTS.md` es genial. Asegurar que nuevos componentes sigan el patrón `{Nombre}.page.jsx` + `{Nombre}.module.css` + lógica en `logic/`. Evitar prop drilling agregando Context donde sea necesario.
- **API y Datos**: Como usa datos simulados, preparar para backend real con SWR o React Query para caching y fetching optimizado.

## 6. Tests y CI/CD
- **Expandir Tests**: Hay tests con Jest, pero agregar más unitarios para hooks, utils y componentes. Incluir tests de integración para rutas y E2E con Playwright.
- **CI/CD**: Agregar GitHub Actions para builds automáticos, tests y linting en PRs. Configurar workflows para `npm run build`, `npm run test` y `npm run lint`. Esto previene regresiones.
- **Monorepo si crece**: Si el proyecto escala, considerar Nx o Turborepo para caching de builds.

## 7. Documentación y Proyecto
- **Mejorar README**: Agregar secciones como "Arquitectura" (referenciando `docs/ARCHITECTURE.md`), "Contribuir" (usando `CONTRIBUTING.md`), y ejemplos de uso. Incluir diagramas de Mermaid para rutas o componentes.
- **Docs Internos**: `docs/` tiene archivos buenos, pero agregar más detalles en `MOCK_DATA.md` sobre cómo extender datos simulados. Crear un changelog para versiones.
- **Licencia y Soporte**: `LICENSE` y `SUPPORT.md` están bien, pero asegurar que `CODE_OF_CONDUCT.md` y `SECURITY.md` sean claros para colaboradores.
- **Scripts Adicionales**: Agregar scripts para generar coverage reports o checks de dependencias obsoletas.

## Priorización y Próximos Pasos
- **Inicio (Bajo esfuerzo, alto impacto)**: Agregar ESLint/Prettier y CI/CD — impacto inmediato en calidad y colaboración.
- **Medio (Moderado esfuerzo)**: Migrar a TS y mejorar tests/accesibilidad — fortalece el código y UX.
- **Avanzado (Alto esfuerzo)**: Optimizaciones de rendimiento, estado y seguridad — para escalabilidad futura.

Este roadmap es flexible; puedes implementar en iteraciones. Si se añade algo nuevo, actualizar este documento. Para más detalles o implementación, consulta `AGENTS.md` o abre issues en el repo.</content>
<parameter name="filePath">c:\Users\Mario Rincón Sanz\Documents\PROYECTO\app_noticias\IMPROVEMENTS.md