---
applies_to:
  languages: [typescript]
  application_types: [cli]
---
- Keep one module per command, in one folder for the commands.
- Prefer one real executable entrypoint even when local and installed command surfaces differ.
- Prefer command parsing and command execution implemented in TypeScript source.
- Do not create generic catch-all files such as `utils.ts` for unrelated behavior.
