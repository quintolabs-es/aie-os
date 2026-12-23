# TypeScript

## Compiler

- `strict` is on. Do not weaken it per file.
- No `any`. Use `unknown` and narrow it. An unavoidable `any` needs a comment explaining why.
- No `@ts-ignore`. `@ts-expect-error` with a reason is acceptable when the failure is temporary and tracked.
- Explicit return types on exported functions. Inference is fine for locals.

## Style

- `import type { ... }` for type-only imports.
- Prefer `type` for unions and function shapes, `interface` for object contracts meant to be extended.
- No enums. Use a union of string literals, or a `const` object with `as const`.
- Named exports. Reserve default exports for framework files that require them.

## Practice

- Model impossible states out of existence with discriminated unions rather than optional fields checked at runtime.
- Validate data crossing a system boundary at the boundary, and type the result. Do not cast untrusted input.
- No circular imports between modules.
