# App Noticias

App Noticias es una aplicación frontend de noticias sociales construida con Next.js y React. El proyecto organiza la experiencia en feeds, perfiles, foros, listas, notificaciones, historial, seguimiento, búsqueda/exploración y ajustes, usando datos simulados mientras se prepara la integración con servicios reales.

## Estado del proyecto

- Aplicación frontend en desarrollo activo.
- Backend real, autenticación persistente, subida real de media y moderación productiva todavía no forman parte del repositorio.
- Los datos de perfiles, news, comentarios, foros, listas, tendencias y notificaciones se simulan desde módulos locales del propio frontend.
- La aplicación usa el App Router de Next.js en `app/` y encapsula la mayoría de interfaces en `src/interfaces/`.

## Stack principal

- **Framework:** Next.js 16.
- **UI:** React 19.
- **Lenguaje:** JavaScript y JSX.
- **Estilos:** CSS global, CSS Modules y CSS tradicional por interfaz/componente.
- **Rutas:** Next App Router (`app/`).
- **Datos simulados:** repositorios y mock data locales en `src/repositories/`, `src/features/` y `src/mockData/`.
- **Internacionalización:** contexto y recursos propios en `src/i18n/`.
- **Tests:** Jest con `jest-environment-jsdom` y Testing Library.
- **Gestor de paquetes:** npm.

## Rutas principales

| Ruta | Descripción |
| --- | --- |
| `/` | Redirige a Inicio. |
| `/home` | Feed principal de news. |
| `/explore` | Exploración y tendencias. |
| `/following` | Perfiles seguidos y actividad relacionada. |
| `/forums` | Overview de foros, búsquedas y detalle de foro. |
| `/lists` | Listas guardadas y detalle de lista. |
| `/notifications` | Notificaciones navegables. |
| `/history` | Historial de actividad. |
| `/settings` | Ajustes de usuario, interfaz y accesibilidad. |
| `/login` | Vista de acceso simulada. |
| `/news` y rutas con scope | Detalle de contenido y navegación contextual. |

## Requisitos

- Node.js `>=20.9.0`.
- npm `>=10.0.0`.

Las versiones recomendadas también están declaradas en `package.json` mediante `engines`.

## Instalación

```bash
npm install
```

## Desarrollo

```bash
npm run dev
```

Next.js levantará el servidor de desarrollo, normalmente en:

```txt
http://localhost:3000
```

## Scripts disponibles

```bash
npm run dev
```

Inicia el servidor de desarrollo de Next.js.

```bash
npm run build
```

Genera una build de producción con `next build`.

```bash
npm run start
```

Sirve la build de producción con `next start`.

```bash
npm run lint
```

Ejecuta las comprobaciones estáticas disponibles del repositorio: ausencia de logs de debug en `app/` y `src/`, y validación de límites de CSS del perfil.

```bash
npm run test
```

Ejecuta la suite de Jest en modo secuencial.

```bash
npm run test:watch
```

Ejecuta Jest en modo watch.

```bash
npm run test:ci
```

Ejecuta Jest en modo CI.

```bash
npm run check:profile-css-boundaries
```

Comprueba que los estilos del shell de Profile y sus partes no vuelven a acoplarse de forma cruzada.

## Estructura del repositorio

```txt
app/                         Rutas de Next.js, layout raíz y providers del App Router.
docs/                        Documentación de arquitectura, accesibilidad, i18n y datos mock.
public/                      Assets estáticos servidos por Next.js.
scripts/                     Comprobaciones internas del repositorio.
src/application/             Shell de navegación, rutas adaptadoras, estado de vista y providers.
src/components/              Componentes reutilizables y modales compuestos.
src/features/                Dominios funcionales y repositorios por feature.
src/hooks/                   Hooks transversales del frontend.
src/i18n/                    Contexto, recursos y helpers de traducción.
src/interfaces/              Vistas principales de la aplicación.
src/layout/                  Layouts compartidos de pantalla.
src/mockData/                Datos simulados transversales.
src/repositories/            Repositorios/selectores del backend simulado.
src/styles/                  Estilos y tokens compartidos.
src/utils/                   Utilidades transversales.
```

## Datos simulados y futura integración

El proyecto es frontend-only por ahora. Cualquier dato visible debe salir del backend simulado local para mantener una única fuente de verdad:

- Perfiles: `src/repositories/profile/`.
- Dominios como foros, explore o feeds: `src/features/`.
- Datos mock transversales: `src/mockData/`.
- Documentación relacionada: `docs/MOCK_DATA.md`.

Cuando exista una API real, la intención es sustituir repositorios y adaptadores de datos sin reescribir las interfaces visuales.

## Internacionalización

La UI usa recursos propios de i18n en `src/i18n/`. El texto visible de componentes debe obtenerse mediante `t(...)` y no hardcodearse en las vistas. El contenido que representa datos de usuario o backend simulado no se traduce desde la capa de interfaz.

Consulta `docs/I18N.md` para más detalles.

## Accesibilidad

El proyecto busca mantener navegación por teclado, foco visible, textos alternativos, semántica HTML adecuada y opciones de lectura/accesibilidad desde Ajustes.

Consulta `docs/ACCESSIBILITY.md` para más detalles.

## Calidad y convenciones

- Mantener una única fuente de verdad para datos y contratos.
- Evitar duplicar rutas, modelos o estructuras legacy.
- No introducir logs de debug en código de aplicación.
- Mantener la estructura modular documentada en `docs/ARCHITECTURE.md`.
- Usar `npm run lint` y `npm run test` antes de abrir cambios.

## Documentación adicional

- `docs/ARCHITECTURE.md`
- `docs/MOCK_DATA.md`
- `docs/I18N.md`
- `docs/ACCESSIBILITY.md`
- `ROADMAP.md`
- `SECURITY.md`
- `SUPPORT.md`

## Licencia

Este proyecto se distribuye bajo licencia MIT. Consulta `LICENSE` para el texto completo.
