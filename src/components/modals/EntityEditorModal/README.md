# EntityEditorModal form renderer

`EntityEditorForm` renderiza formularios estandar desde una lista `fields`.

```jsx
import { EntityEditorForm } from "./EntityEditorModal";

<EntityEditorForm fields={fields} beforeFields={mediaEditor} afterFields={footer} />;
```

Cada field debe declarar `id`, `type`, `label`, `value` y `onChange`.

Tipos soportados:
- `text`
- `textarea`
- `radio`

Layouts soportados:
- `standard`
- `afterMedia`
- `fullBleed`
- `compact`

Si necesitas una clase puntual, usa `customClassName` como override explicito del campo.
