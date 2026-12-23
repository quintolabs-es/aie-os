Applies to Vue 3 single-page applications.

### Components

- Composition API with `<script setup>`. Options API is not used in new code.
- Type `defineProps` and `defineEmits`. Props are camelCase in script, kebab-case in templates.
- Plain SFC templates. No template preprocessor.
- One component per file, named in PascalCase after what it renders. Multi-word names throughout.
- Order within an SFC: `<template>`, `<script setup>`, `<style scoped>`.
- Styles are scoped. A component does not reach outside itself to style another.

### State and routing

- One store per domain for shared state. A store owns its domain's data and the actions that change it.
- Local state stays local. Do not promote component state to a store to pass it two levels down — use provide/inject or props.
- Lazy-load route components.
- Route guards handle authorization. Components assume they are allowed to render.

### Tests and checks

- Test rendered behavior and emitted events, not internal component state. The integration tests of the screens render the components in a browser environment.
- The linter checks Vue templates as well as scripts. No circular imports.

### Layout

```
src/
  modules/<domain>/     # domain features: views, components, store, service
  components/           # shared presentational components
  services/             # API clients
  stores/               # cross-domain stores
  router/
  composables/
  types/
```
