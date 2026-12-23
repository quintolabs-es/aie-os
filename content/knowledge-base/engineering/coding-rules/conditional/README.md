# Conditional Coding Rules

This folder is optional.

Use it only for rules that apply when multiple selected dimensions match together, for example:

- language + application type
- language + framework
- framework + technology

Each file in this folder must declare `applies_to` frontmatter.

Example:

```md
---
applies_to:
  frameworks: [django]
  technologies: [rabbitmq]
---
```

Matching rules:

- different dimensions use `AND`
- multiple values in one dimension use `OR`
- missing or empty `applies_to` means the file applies nowhere

E.g., the following rules file would apply to REST APIs in both `python` and `typescript`
```md
---
applies_to:
  languages: [python, typescript]
  application_types: [rest-api]
---
```
