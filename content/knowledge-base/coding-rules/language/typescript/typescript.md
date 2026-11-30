### Compiler

- Use strict compiler settings and keep type errors at zero. `strict` is on; do not weaken it per file.
- Code changes must pass TypeScript compilation or the strongest configured static type check before they are considered complete.
- No `any` in production code. Use `unknown` and narrow it. An unavoidable `any` needs a comment explaining why, at a documented boundary.
- No `@ts-ignore`. `@ts-expect-error` with a reason is acceptable when the failure is temporary and tracked.
- Explicit return types on exported functions. Inference is fine for locals.

### Files and exports

- Use one primary exported type, function, class, or module value per file. The file name must match the primary export.
- Supporting `interface` and `type` contract objects may stay in the same file when they are tightly scoped to that primary export.
- If an `interface` or `type` contract is used by only one implementation and is not reused, it may stay in the same file as that implementation.
- If a contract is defined in its own file, keep its request and response types in that same file.
- Named exports. Reserve default exports for framework files that require them.
- `import type { ... }` for type-only imports.
- No circular imports between modules.

### Types

- Prefer explicit domain types over loose object literals.
- Prefer `type` for unions and function shapes, `interface` for object contracts meant to be extended.
- No enums. Use a union of string literals, or a `const` object with `as const`.
- Model impossible states out of existence with discriminated unions rather than optional fields checked at runtime. Prefer discriminated unions for state and result modeling.
- Prefer `readonly` data where mutation is not required.
- Validate untrusted runtime input at the boundary before narrowing types, and type the result. Do not cast untrusted input, and do not use type assertions to bypass missing validation.

### Practice

- Keep asynchronous flows explicit and handle rejected promises.
- Do not use shared mutable module state for request-scoped behavior.
- If a TypeScript project already uses a package manager, keep it and do not switch it implicitly.
- Name test files after the command or subsystem under test, using `<subject>.test.ts` or `<subject>.test.js`.
