# App Noticias

App Noticias es una aplicacion frontend de noticias sociales construida con Vite, React y React Router. El proyecto organiza la experiencia en feeds, perfiles, foros, listas, notificaciones, historial, seguimiento, busqueda/exploracion y ajustes, usando datos simulados mientras se integra con un backend externo.

## Estado del proyecto

- Aplicacion frontend en desarrollo activo.
- El backend real es externo a este repositorio; autenticacion persistente, subida real de media y moderacion productiva se consumen mediante APIs externas cuando esten disponibles.
- Los datos de perfiles, news, comentarios, foros, listas, tendencias y notificaciones se simulan desde modulos locales del propio frontend.
- La aplicacion usa React Router en `src/application/router/` y encapsula la mayoria de interfaces en `src/interfaces/`.

## Stack principal

- **Build/dev server:** Vite.
- **UI:** React 19.
- **Lenguaje:** JavaScript y JSX.
- **Estilos:** CSS global, CSS Modules y CSS tradicional por interfaz/componente.
- **Rutas:** React Router (`src/application/router/`).
- **Datos simulados:** repositorios y mock data locales en `src/repositories/`, `src/features/` y `src/mockData/`.
- **Internacionalizacion:** contexto y recursos propios en `src/i18n/`.
- **Tests:** Jest con `jest-environment-jsdom` y Testing Library.
- **Gestor de paquetes:** npm.

## Rutas principales

| Ruta | Descripcion |
| --- | --- |
| `/` | Redirige a Inicio. |
| `/home` | Feed principal de news. |
| `/explore` | Exploracion y tendencias. |
| `/following` | Perfiles seguidos y actividad relacionada. |
| `/forums` | Overview de foros, busquedas y detalle de foro. |
| `/lists` | Listas guardadas y detalle de lista. |
| `/notifications` | Notificaciones navegables. |
| `/history` | Historial de actividad. |
| `/settings` | Ajustes de usuario, interfaz y accesibilidad. |
| `/login` | Vista de acceso simulada. |
| `/u/...`, `/f/...` y rutas con scope | Detalle de contenido y navegacion contextual. |

## Requisitos

- Node.js `>=20.9.0`.
- npm `>=10.0.0`.

Las versiones recomendadas tambien estan declaradas en `package.json` mediante `engines`.

## Instalacion

```bash
npm install
```

## Desarrollo

```bash
npm run dev
```

Vite levantara el servidor de desarrollo, normalmente en:

```txt
http://localhost:5173
```

## Scripts disponibles

```bash
npm run dev
```

Inicia el servidor de desarrollo de Vite.

```bash
npm run build
```

Genera una build de produccion con `vite build`.

```bash
npm run start
```

Inicia el servidor de Vite configurado para acceso local/red.

```bash
npm run preview
```

Sirve localmente la build generada en `dist/`.

```bash
npm run lint
```

Ejecuta las comprobaciones estaticas disponibles del repositorio: ausencia de logs de debug en `src/`, y validacion de limites de CSS del perfil.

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
docs/                        Documentacion de arquitectura, accesibilidad, i18n y datos mock.
public/                      Assets estaticos servidos por Vite.
scripts/                     Comprobaciones internas del repositorio.
src/application/             Router, shell de navegacion, rutas adaptadoras, estado de vista y providers.
src/components/              Componentes reutilizables y modales compuestos.
src/features/                Dominios funcionales y repositorios por feature.
src/hooks/                   Hooks transversales del frontend.
src/i18n/                    Contexto, recursos y helpers de traduccion.
src/interfaces/              Vistas principales de la aplicacion.
src/layout/                  Layouts compartidos de pantalla.
src/mockData/                Datos simulados transversales.
src/repositories/            Repositorios/selectores del backend simulado.
src/styles/                  Estilos y tokens compartidos.
src/utils/                   Utilidades transversales.
```

## Datos simulados y futura integracion

El proyecto es frontend-only. Cualquier dato visible debe salir del backend simulado local hasta que exista el endpoint externo correspondiente:

- Perfiles: `src/repositories/profile/`.
- Dominios como foros, explore o feeds: `src/features/`.
- Datos mock transversales: `src/mockData/`.
- Documentacion relacionada: `docs/MOCK_DATA.md`.

Cuando exista una API real, la intencion es sustituir repositorios y adaptadores de datos sin reescribir las interfaces visuales.

## Internacionalizacion

La UI usa recursos propios de i18n en `src/i18n/`. El texto visible de componentes debe obtenerse mediante `t(...)` y no hardcodearse en las vistas. El contenido que representa datos de usuario o backend simulado no se traduce desde la capa de interfaz.

Consulta `docs/I18N.md` para mas detalles.

## Accesibilidad

El proyecto busca mantener navegacion por teclado, foco visible, textos alternativos, semantica HTML adecuada y opciones de lectura/accesibilidad desde Ajustes.

Consulta `docs/ACCESSIBILITY.md` para mas detalles.

## Calidad y convenciones

- Mantener una unica fuente de verdad para datos y contratos.
- Evitar duplicar rutas, modelos o estructuras legacy.
- No introducir logs de debug en codigo de aplicacion.
- Mantener la estructura modular documentada en `docs/ARCHITECTURE.md`.
- Usar `npm run lint` y `npm run test` antes de abrir cambios.

## Documentacion adicional

- `docs/ARCHITECTURE.md`
- `docs/MOCK_DATA.md`
- `docs/I18N.md`
- `docs/ACCESSIBILITY.md`
- `ROADMAP.md`
- `SECURITY.md`
- `SUPPORT.md`

## Licencia

Este proyecto se distribuye bajo licencia MIT. Consulta `LICENSE` para el texto completo.
