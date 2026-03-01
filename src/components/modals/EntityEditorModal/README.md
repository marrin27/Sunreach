# EntityEditorModal form renderer

`EntityEditorForm` permite construir formularios del editor con una configuración declarativa y mantener el estilo unificado de `EntityEditorModal/parts`.

## Caso estándar

```jsx
import { EntityEditorForm } from "./EntityEditorModal";

const fields = [
  {
    id: "list-title",
    type: "text",
    label: "Título",
    value: values.name,
    onChange: (event) => setValues({ ...values, name: event.target.value }),
    maxLength: 80,
    errorText: !values.name?.trim() ? "El titulo no se puede dejar vacio." : "",
  },
  {
    id: "list-description",
    type: "textarea",
    label: "Descripción",
    value: values.description,
    onChange: (event) => setValues({ ...values, description: event.target.value }),
    maxLength: 280,
  },
  {
    id: "list-visibility",
    type: "radio",
    label: "Privacidad",
    value: values.visibility,
    onChange: (event) => setValues({ ...values, visibility: event.target.value }),
    options: [
      { id: "public", value: "public", label: "Pública" },
      { id: "private", value: "private", label: "Privada" },
    ],
  },
];

<EntityEditorForm fields={fields} />;
```

## Caso con excepción

`EntityEditorForm` soporta override por campo (`render`) y bloques especiales (`beforeFields` y `afterFields`), además de `children` para compatibilidad progresiva.

```jsx
<EntityEditorForm
  beforeFields={<MediaEditor />}
  fields={[
    {
      id: "name",
      type: "text",
      label: "Nombre",
      value: profile.displayName,
      onChange: handleNameChange,
      layout: { customClassName: entityEditorPatterns.afterMediaEditorField },
    },
    {
      id: "custom",
      type: "text",
      render: () => <CustomBlock />,
    },
  ]}
  afterFields={<TagsEditor />}
>
  <LegacyManualBlock />
</EntityEditorForm>
```
