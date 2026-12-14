Rules for browser-delivered applications, independent of the framework implementing them.

### Boundaries

- All API access goes through a services layer. Components never call `fetch` or an HTTP client directly.
- Keep server-cached data separate from UI state. They have different lifetimes and different invalidation rules.
- Domain logic does not live in components. A component renders and delegates.

### User-facing behavior

- Every asynchronous view defines its loading, empty, and error states. A spinner with no failure path is incomplete.
- No hardcoded user-facing strings. Externalize for translation from the first commit.
- Accessibility baseline: semantic markup, keyboard navigation, labelled form controls, visible focus.
- Errors surfaced to the user are actionable. Do not render raw server messages or stack traces.

### Dates and time

- `Date` is the type of an instant and of nothing else. An instant arrives as RFC 3339 in UTC and is displayed in the viewer's zone with `Intl.DateTimeFormat`.
- A calendar date never passes through `Date`: `new Date('2026-10-08')` is midnight UTC and shows the previous day west of Greenwich, and `toISOString()` gives the UTC day. It is kept, compared and shown as its `YYYY-MM-DD` string, and a date picker gives and takes that string unchanged.
- The instant bounds of a day in the viewer's zone (a "today" filter on an instant field) come from the date library or from `new Date(year, monthIndex, day)`, which the runtime resolves when midnight does not exist; the end of the day is the start of the next one, never `` `${day}T00:00:00` `` with an offset written by hand, never 24 hours added.
- The current instant comes from the injected clock, never from `new Date()` or `Date.now()`. Fake timers MAY advance `setTimeout` and `setInterval` only, with `Date` left unfaked.
- Tests that render dates run in a non-UTC zone at least once (the `TZ` variable of the test process).

### Decimal numbers

- A decimal number from the API (an amount, a price, a rate) is never a JavaScript `number`: `JSON.parse` and `response.json()` round it beyond 15 significant digits (architecture rules, "Decimal Numbers"). The services layer parses the bodies that carry one with a lossless JSON parser and hands it on as a decimal string, or as a value of the one decimal library of the application, typed as such.
- Arithmetic on money uses that decimal library, never `+`, `-`, `*` or `/` on numbers.
- A decimal number is displayed by formatting its decimal string with `Intl.NumberFormat` in the viewer's locale, with the currency of its field for money; an input gives a decimal string, validated against the range and the decimals of the contract, and the services layer writes it into the body as a JSON number, digit for digit.
- Tests of a screen that shows or edits money include an amount at the top of its range with all its decimals, mocked at the HTTP boundary as raw JSON text.

### Delivery

- Route-level code splitting. The initial bundle carries only what the first screen needs.
- Set an explicit performance budget for bundle size and time to interactive, and fail the build when it is exceeded.
- No secrets in the bundle. Anything shipped to the browser is public.
- Token storage, refresh, and expiry handling live in exactly one place.

### Tests

- Every screen has integration tests in each state it shows, with the API mocked at the HTTP boundary, so the services layer runs.
