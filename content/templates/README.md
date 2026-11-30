# Templates

The templates the rules name. `build.js` copies them, byte for byte, into the target project with the rules that name them. Rules name a template by that place in the project, never by its path here. This README is not copied.

## `architecture/`

Copied to `.aie-os/templates/architecture/` for every persona that includes `architecture`.

- **`c4-l2.drawio`:** the C4 level 2 template. A new page of a Solution Architecture starts as a copy. Named in the architecture rules, "Solution Architecture".
- **`adr.md`:** the ADR template. A new ADR starts as a copy. Named in "Solution Architecture" and "ADR template", which also states its sections, so an ADR is checked against the rule text alone.

## Placeholders

- **`{placeholder}`:** replaced when the template is used, as "Solution Architecture" says: "Every `{placeholder}` is replaced".
