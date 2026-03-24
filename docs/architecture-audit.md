# Auditoría arquitectónica de la app

## Alcance

Este documento recoge una revisión arquitectónica del repositorio orientada a detectar oportunidades de mejora en:

- fuentes de verdad,
- centralización de datos y reglas,
- estructura de carpetas y archivos,
- convenciones de nombres,
- distribución de responsabilidades,
- módulos demasiado grandes o demasiado pequeños,
- y zonas donde la arquitectura objetivo todavía no coincide del todo con la implementación real.

No propone cambios de código directos; su objetivo es servir como base para refactors posteriores con criterio.

---

## Conclusión ejecutiva

La app no está mal estructurada. De hecho, se aprecia una intención clara de ordenar el proyecto con una arquitectura basada en:

- separación entre `app/`, `interfaces/`, `components/` y `shared/`,
- convención por feature,
- repositorios como acceso a datos,
- y una noción de single source of truth para el estado de vista.

El problema es que la implementación aún convive con trazas de crecimiento orgánico y eso genera una arquitectura híbrida:

- parte del sistema ya sigue el modelo objetivo,
- otra parte sigue accediendo a datos o responsabilidades de forma más directa,
- y algunas fronteras entre dominio, feature, mock y presentación todavía están difusas.

La sensación global es esta:

> La arquitectura deseada está bastante bien planteada, pero todavía no está cerrada del todo como contrato real del código.

Esto no parece un problema de base, sino de consolidación.

---

# 1. Single source of truth: existe como intención, pero no como frontera estricta

La documentación arquitectónica deja claro que los repositorios deberían ser el acceso único a datos simulados y que las vistas y lógicas no deberían depender directamente de datasets crudos.

Sin embargo, en la práctica todavía hay consumo directo de:

- `shared/data/following`,
- `shared/data/explore`,
- `shared/data/search`,
- `shared/data/opinions`,
- e incluso de fuentes ligadas a la propia interfaz de Foros.

### Qué implica esto

- La fuente de verdad no está encapsulada del todo.
- Cambiar un shape o una regla de hidratación obliga a revisar muchos puntos.
- Se mezclan tres niveles de acceso a datos:
  1. dataset crudo,
  2. repositorio,
  3. lógica de feature que actúa como mini-capa de acceso.

### Problema arquitectónico real

Esto reduce mucho el valor de haber introducido repositorios. Si la UI puede seguir entrando por el dataset directamente, el repositorio deja de ser frontera y pasa a ser una opción más.

### Recomendación

Definir una regla fuerte:

- **UI y lógica de pantallas** → solo consumen repositorios o selectores de dominio.
- **Datasets base** → no forman parte de la API pública de la app.
- **Hidratación y normalización** → se centralizan en una capa única y previsible.

---

# 2. Los repositorios existen, pero varios son todavía demasiado finos

Varios repositorios actuales funcionan más como pasarela que como frontera real:

- reexportan funciones o constantes,
- hacen wrappers mínimos,
- pero no encapsulan de verdad la complejidad del dominio.

### Riesgo

Cuando un repositorio solo reexpone arrays o helpers del dataset:

- el consumidor sigue acoplado al modelo interno,
- los nombres de almacenamiento acaban filtrándose a toda la app,
- y el repositorio no se convierte en el sitio donde centralizar transformaciones, validaciones o joins.

### Recomendación

Convertir los repositorios en módulos de acceso de dominio de verdad.

Por ejemplo:

- `profileRepository` debería ocultar dataset, refs y shape interno.
- `listRepository` debería exponer operaciones de lectura de listas, no arrays crudos.
- `notificationRepository` debería entregar view-models o entidades normalizadas, no solo constantes reexportadas.

---

# 3. Frontera confusa entre dominio, mocks y data de feature

Ahora mismo conviven varias capas de datos con responsabilidades que se solapan:

- `shared/data/*`,
- `shared/data/entities/*`,
- `shared/repositories/*`,
- `shared/api/mocks/*`,
- `interfaces/*/data/*`,
- y archivos `*.data.js` sueltos dentro de algunas interfaces.

### Por qué esto es problemático

No siempre queda claro qué representa cada capa:

- qué es dominio canónico,
- qué es fixture o mock de prueba,
- qué es selector de feature,
- qué es ensamblado de view-model,
- y qué es simple dato temporal de UI.

### Caso especialmente revelador

`posts.mock.js` actúa más como una fuente de datos central del dominio feed que como un mock aislado de infraestructura. Si además un repositorio transversal como `feedEntityRepository` depende de él para resolver entidades, entonces ya no es un mock “marginal”; está participando en el modelo principal.

### Recomendación

Separar mejor estas capas:

- **domain/** para entidades y reglas del negocio simulado,
- **repositories/** para acceso y composición,
- **fixtures/** o **mocks/** para datos puramente auxiliares,
- **feature-data/** para selectores o adapters específicos de pantalla.

---

# 4. Hay archivos de datos demasiado grandes y con demasiadas responsabilidades

Algunos ficheros concentran mucho peso:

- `profiles.js`,
- `opinions.js`,
- `posts.js`.

### Qué mezclan hoy

En esos archivos conviven en distintos grados:

- datasets,
- lógica de hidratación,
- normalización,
- cálculo de campos derivados,
- relaciones entre entidades,
- y ensamblado de estructuras listas para la UI.

### Riesgo arquitectónico

- Cuesta navegar el dominio.
- Aumenta la probabilidad de duplicación.
- Es más difícil saber qué parte es dato y qué parte es lógica.
- La modificación de cualquier detalle funcional se vuelve más arriesgada.

### Recomendación

Trocear por responsabilidad, no por tamaño arbitrario.

Patrón sugerido:

```text
shared/domain/profiles/
  dataset.js
  selectors.js
  hydration.js
  normalizers.js
  index.js
```

Y lo mismo para opiniones, listas, notificaciones y feed.

---

# 5. También hay el extremo contrario: archivos demasiado finos o ceremoniales

La convención por feature está bien, pero en algunas zonas hay archivos cuya responsabilidad es demasiado pequeña:

- wrappers mínimos,
- rutas que solo crean un componente scoped y lo renderizan,
- reexports con poco valor,
- lógica separada en archivos que apenas añaden frontera conceptual.

### Problema real

El árbol parece muy ordenado, pero el coste cognitivo puede subir porque:

- aumenta el número de archivos a recorrer,
- se introducen saltos mentales innecesarios,
- y parte de la estructura pasa a ser más ritual que funcional.

### Recomendación

Aplicar una regla simple:

> Un archivo debe existir porque encapsula una responsabilidad reconocible, no solo porque “toca” dividirlo.

Si un archivo puede integrarse en otro sin perder claridad ni frontera conceptual, probablemente no necesita existir por separado.

---

# 6. La capa de rutas tiene buen planteamiento, pero todavía no está totalmente homogeneizada

La existencia de `createScopedPageRoute` va en la dirección correcta: unifica el patrón de `PageViewStateScope` para las pantallas.

Pero al revisar las rutas se observa una situación mixta:

- varias páginas crean el route scoped dentro del propio render,
- algunas rutas montan `PageViewStateScope` manualmente,
- y el patrón no está completamente estabilizado.

### Qué señala esto

Esto suele indicar una de dos cosas:

1. el helper actual es útil, pero todavía no cubre todos los casos reales,
2. o el patrón de rutas aún no está suficientemente cerrado.

### Recomendación

Definir solo dos patrones oficiales y documentar el checklist de decisión en `architecture-audit.md` y en la futura `architecture.md`:

1. `createScopedPageRoute` (estándar)
   - la vista se monta con `component={...}` (sin `render` inline).
   - `pageKey` es estable/literal para la ruta (o pre-calculado antes de invocar).
   - no se necesita `memoryOverride`.
   - no hay necesidad de composiciones extra de providers en el wrapper.
   - ejemplos: Home, Following, Profile, Explore, Trend, History, Notifications, Lists.

2. `createDynamicScopedPageRoute` (dinámico)
   - necesitas resolver `pageKey` y/o `scope` desde `routeProps` (función via `resolveValue`).
   - necesitas `memoryOverride` explícito.
   - necesitas `render` para envolver la UI con providers adicionales (e.g. `ExploreSearchProvider`).
   - necesitas devolver ramas de UI distintas en la misma ruta sin un componente intermediario adicional (ej. `FeedEntityRoute`).

Todo lo demás debería considerarse excepción explícita y explicar en comentarios de la ruta por qué no aplica ninguno de los patrones.

---

# 7. Riesgo de fragmentación por proliferación de contextos

La estrategia general de providers globales, de pantalla y de feature es razonable.

El riesgo aparece cuando el número de contextos especializados crece y cuesta ver con claridad:

- cuál es global,
- cuál es de pantalla,
- cuál es transitorio,
- cuál es dueño del dato,
- y qué estado se persiste frente al que solo acompaña una interacción local.

### Síntoma arquitectónico

Cuando una app acumula muchos contextos en `shared/contexts`, existe el peligro de que `shared/` pase a ser un contenedor de cosas “repartidas por todo el sistema” sin un mapa claro de alcance.
### Auditoría realizada

Se mapearon **15 contextos** actuales en `src/shared/contexts`, clasificados así:

#### **App-Wide (5 contextos — mounted en root)**

Son servicios globales que trascienden una sola pantalla:

1. `FeedbackContext.jsx` — notificaciones de feedback con auto-dismiss
2. `UserListsContext.jsx` — gestión global de listas del usuario
3. `MediaPlaybackContext.jsx` — estado de reproducción de media por post
4. `AppShellContext.jsx` — navegación, visibilidad de sidebar, comandos app-level
5. `FeedInteractionContext.jsx` — registro centralizado de handlers de feed

Están en `src/app/providers.jsx` y se montan en la raíz. **Estado actual:** bien clasificados.

#### **Screen-Scoped (8 contextos — mounted en interfaces concretas)**

Gestión de estado por pantalla, normalmente dentro de `PageViewStateScope`:

1. `ViewStateScopeContext.jsx` — persistencia de tab/scroll/filter por interfaz
2. `SidebarActionsContext.jsx` — acciones del sidebar por interfaz (con cascading)
3. `AddNewsToListContext.jsx` — Listas solamente
4. `ListDetailContext.jsx` — Listas detail solamente
5. `ForumDetailContext.jsx` — Foros detail solamente
6. `ForumProfileContext.jsx` — Foros cascading a subcomponentes
7. `PostProfileContext.jsx` — Perfil → feed cascading
8. `OpinionProfileContext.jsx` — Perfil → opiniones cascading

Algunos ya están bien scoped (Listas, Foros), otros cascadan a componentes compartidos (PostProfile, OpinionProfile).

**Acción necesaria:** revisar PostProfileContext y OpinionProfileContext; si solo se usan en Profile + sus subcomponentes de feed, podrían pasar de `shared/contexts` a `interfaces/Profile/contexts/`.

#### **Interaction-Scoped (2 contextos — mounted a nivel de componente)**

Efímeros, creados alrededor de una interacción específica:

1. `PostThreadContext.jsx` — estado de thread dentro de detail panel
2. `PostItemActionsContext.jsx` — acciones a nivel de post item

**Estado actual:** bien scoped, pero PostItemActionsContext es muy pequeño.
### Recomendación

Aplicar esta clasificación y hacer cumplir:

1. **No añadir nuevos contextos a `shared/contexts` sin justificar su alcance.**
2. **Si un contexto solo se usa en una interfaz concreta, vive en `interfaces/Feature/contexts/` o en feature-local.**
3. **Screen-scoped pero compartido entre componentes (ej. PostProfileContext):** usar cascading providers, no single global.
4. **Para alcances transitorios:** mantener en nivel de componente, no en `shared/`.

Regla operativa:

- si solo lo usa una interfaz concreta, no debería vivir en `shared/contexts`,
- si cascada a componentes compartidos, usa `Provider` + `Hook` con `useContext(null)` fallback,
- si no existe en la documentación de un contexto, asumir que es "a revisar".

---

# 8. Naming y organización: la dirección es buena, pero todavía hay varias gramáticas coexistiendo

La convención descrita en `docs/architecture.md` es clara y útil. El problema es que no toda la app la aplica con el mismo grado de simetría.

Hoy conviven cosas como:

- `Feature.page.jsx` en unas features,
- `Feature.logic.js` en raíz o dentro de `logic/` según el caso,
- `Feature.data.js` a veces en raíz y a veces repartido,
- subdirectorios `shared/` dentro de interfaces,
- y diferentes combinaciones de `logic/`, `hooks/`, `data/` y `parts/`.

### Consecuencia

El árbol es relativamente entendible, pero no del todo predecible para alguien nuevo.

### Recomendación

Homogeneizar el contrato interno de una feature grande. Por ejemplo:

```text
interfaces/Feature/
  Feature.page.jsx
  Feature.module.css
  data/
  logic/
  parts/
  hooks/
  index.js
```

Y usar versiones reducidas solo cuando la feature sea realmente pequeña.

---

# 9. Mezcla de lógica de dominio y lógica de pantalla en hooks de feature

Hay hooks de pantalla que ya no solo gestionan estado de UI, sino también:

- acceso a datos,
- enriquecimiento,
- derivación de colecciones,
- ensamblado de view-models,
- y coordinación de fetch.

### Problema potencial

Eso suele acabar generando duplicaciones entre pantallas que comparten parte del dominio pero no comparten todavía la lógica derivada.

### Recomendación

Dejar en los hooks de feature principalmente:

- ciclo de vida,
- coordinación,
- estado local,
- integración con navegación.

Y mover la derivación reutilizable a selectores o servicios de dominio compartidos.

---

# 10. `feedEntityRepository` es una buena señal, pero también delata una dispersión fuerte del dominio feed

La existencia de un repositorio capaz de resolver entidades navegables desde distintas fuentes es una buena idea.

Pero también revela que las entidades tipo feed están repartidas entre varios orígenes:

- posts mock,
- notificaciones,
- listas,
- opiniones,
- contenido de foros.

### Lectura arquitectónica

El repositorio está haciendo un trabajo útil, pero también está compensando la falta de un registro o índice unificado de entidades navegables.

### Recomendación

A medio plazo tendría mucho sentido introducir una capa tipo:

- `contentRepository`,
- `feedDomainRegistry`,
- o `entityIndex`.

Su misión sería exponer una API uniforme para resolver cualquier entidad navegable sin tener que rearmar el mapa desde múltiples fuentes dispersas.

---

# 11. Foros es el punto más claro de dependencia invertida

La propia documentación plantea que el acceso a datos de foros debería resolverse por repositorio en vez de depender directamente de `interfaces/Foros/data`.

Hoy, sin embargo, el repositorio de foros depende de esa carpeta de interfaz.

### Por qué esto importa

Eso invierte la dirección ideal de dependencias:

- la interfaz debería depender del dominio,
- no el dominio compartido depender de la interfaz.

### Recomendación

Separar el dominio de foros hacia una zona de `shared/domain/forums` o `shared/data/forums`, dejando `interfaces/Foros` como consumidor puro.

De todas las mejoras detectadas, esta es una de las más valiosas porque aclara una frontera importante de todo el sistema.

---

# 12. El modelo de perfil parece cargar demasiadas cosas a la vez

`profiles.js` funciona como registro compartido de perfiles, lo cual tiene sentido.

Pero dentro del mismo módulo conviven:

- identidad del perfil,
- presentación,
- recomendaciones,
- relaciones,
- y timeline embebida.

Además, en el timeline aparecen señales de convivencia entre shape moderno y campos legacy o redundantes.

### Riesgo

Cuando el perfil carga demasiada información derivada o relacionada:

- cuesta mantener el contrato estable,
- se mezcla la entidad con sus proyecciones,
- y se vuelve menos obvio qué parte es identidad canónica y qué parte es dato de una vista concreta.

### Recomendación

Separar explícitamente:

- entidad perfil,
- relaciones del perfil,
- timeline del perfil,
- bloques derivados para la UI.

El perfil debería ser la identidad canónica; lo demás puede resolverse a través de selectores o ensambladores.

---

# 13. La app está entre dos filosofías de reutilización: por vista y por componente

Esto no es necesariamente malo, pero sí conviene hacerlo explícito.

Se ve ya una base potente en `components/`:

- aside,
- feeds,
- modales,
- componentes utilitarios.

A la vez, todavía existen piezas reutilizables que siguen viviendo dentro de interfaces o lógicas que podrían acabar siendo transversales.

### Recomendación

Definir una política clara de promoción:

- por defecto, todo nace local a la feature,
- si una pieza tiene 2 o más consumidores reales, se evalúa subirla a `components/`,
- si además contiene reglas o contratos transversales, puede subir a `shared/`.

Eso ayuda a evitar dos errores típicos:

- duplicar demasiado,
- o generalizar demasiado pronto.

---

# 14. Falta una columna vertebral más visible de dominios funcionales

La estructura actual es bastante técnica:

- pages,
- logic,
- hooks,
- contexts,
- data,
- repositories.

Funciona, pero le falta una semántica más visible de negocio.

### Oportunidad

Sería más fácil navegar el proyecto si además existiera una agrupación más explícita por dominios como:

- profiles,
- feed,
- forums,
- lists,
- notifications,
- search,
- trends.

### Recomendación

Sin desmontar la estructura actual de golpe, se podría ir convergiendo hacia algo como:

```text
shared/domain/profiles/
shared/domain/feed/
shared/domain/forums/
shared/domain/lists/
shared/domain/notifications/
```

Y dentro de cada dominio:

- entidades,
- normalizadores,
- selectores,
- repositorios,
- adapters.

---

# 15. Priorización recomendada

## Prioridad alta

### A. Cerrar de verdad la frontera de datos

- prohibir imports directos desde `shared/data/*` hacia UI y lógica de features,
- dejar repositorios o selectores de dominio como única entrada.

### B. Extraer el dominio de Foros fuera de `interfaces/Foros/data`

- es la dependencia invertida más clara del proyecto.

### C. Dividir datasets gigantes por responsabilidad

- especialmente perfiles, opiniones y feed/posts.

## Prioridad media

### D. Homogeneizar la gramática interna de las interfaces

- mismo patrón de carpetas para las features grandes.

### E. Consolidar la capa de rutas

- reducir boilerplate,
- oficializar 1–2 patrones de route wrapper,
- evitar variantes accidentales.

### F. Auditar contextos por alcance real

- app-wide,
- screen-scoped,
- interaction-scoped.

## Prioridad media/baja, pero muy rentable a futuro

### G. Crear un registro unificado de entidades navegables del feed

- para reducir la dispersión que hoy absorbe `feedEntityRepository`.

### H. Reducir archivos puramente ceremoniales

- mantener separación solo donde aporte frontera conceptual real.

---

# 16. Diagnóstico final

La sensación general del proyecto es positiva: la app ya tiene una base arquitectónica con intención y con varias buenas decisiones.

Lo que falta no es “reinventarlo todo”, sino consolidar la frontera entre:

- dominio,
- repositorio,
- feature,
- mock,
- y presentación.

La mejor forma de resumir el estado actual sería esta:

> La app ya tiene arquitectura, pero todavía necesita endurecerla como contrato operativo del código.

No parece una base frágil. Parece una base que ha crecido bastante y que ahora necesita una segunda pasada de normalización arquitectónica.

---

# 17. Siguiente paso sugerido

A partir de este documento, lo ideal sería producir en una siguiente fase uno de estos entregables:

1. **Plan de refactor por fases** sin romper funcionalidades.
2. **RFC arquitectónica** con reglas obligatorias de frontera y naming.
3. **Checklist de revisión** para nuevas features.
4. **Mapa de dependencias prohibidas y permitidas**.

Si se hace eso antes de seguir ampliando módulos grandes, el coste de mantenimiento del proyecto debería bajar bastante.
