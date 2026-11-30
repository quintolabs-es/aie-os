### Tooling

- Keep project and tool configuration in one file per project; do not scatter it across per-tool files.
- Use one formatter and one linter, configured in the project, with no overlapping tools.
- Pin direct dependencies by major version (`requests = "2.*"`). Lock files pin the exact resolution.

### Imports

- Group imports: future, standard library, third party, internal platform packages, first party, local.
- One import block per group, separated by a blank line. Two blank lines after the import section.
- Use parentheses and trailing commas for multi-line imports.
- No wildcard imports.

### Typing

- Type hints on every public function, method, and module-level constant.
- Prefer concrete types over `Any`. `Any` needs a comment explaining why.
- Use `X | None`, not `Optional[X]` (Python 3.10 or later).
- Money and every other decimal number is a `decimal.Decimal`, never a `float`. A `Decimal` is built from a `str` or an `int` (`Decimal('0.10')`), never from a `float` (`Decimal(0.1)` is `0.1000000000000000055511151231257827…`), and never turned into a `float`. JSON that carries one is read with `parse_float=Decimal`.

### Functions and classes

- Keep cognitive complexity under 15. Extract a named helper before nesting a third level of control flow.
- Prefer pure functions for domain logic; push I/O to the edges.
- Dataclasses for data, classes for behavior. Do not use a class as a namespace for functions.
- Raise specific exceptions. Never `except:` or bare `except Exception` without re-raising or logging with context.

### Testing

#### Layout

- `tests/` mirrors the package tree. `mypackage/billing/invoice.py` is tested by `tests/mypackage/billing/test_invoice.py`.
- A package `mypackage/billing/` is tested by the tests under `tests/mypackage/billing/`. No tests inside the source packages.
- The tests of the whole project (architecture, conventions) are at the root of `tests/`. Every test folder has an `__init__.py`.
- Test files are named `test_*.py`. Test functions are named after the behavior, not the function under test.
- Fixtures live in the folder whose tests need them. Shared fixtures go up one level, never sideways.
- Object construction lives in factories, not inline in tests.

#### What to test

- Add a test for every behavior change and every bug fix. A bug fix without a regression test is incomplete.
- Test observable behavior, not private implementation details.
- Cover the error paths, not just the happy path.

#### Discipline

- Tests must pass in any order and in parallel. No dependence on execution sequence or leftover state.
- No network calls, no real cloud services, no shared database in unit tests.
- Do not assert on mock call order as the only assertion — assert the resulting behavior.
- Coverage excludes migrations, settings, and generated code. Everything else counts.
