A decimal number is a value whose digits are its meaning: an amount of money, a price, a rate, a
quantity with a fraction. A binary floating-point number (a Python `float`, a JavaScript
`number`, PostgreSQL `double precision`) keeps about 15 significant digits and holds most decimal
fractions only approximately (`0.1`), so it is never the type of a decimal number. A price below
10^10 with 6 decimals has 16 significant digits: read as a float, `9999999999.999999` becomes
`9999999999.999998`.

1. **Exact from end to end.** A decimal number MUST be held in a decimal type (Python `Decimal`,
    PostgreSQL `numeric`, a decimal library in the browser) from the moment it is read to the
    moment it is written: parsed from a body, validated, stored, computed and rendered without
    passing through a binary float. A float MUST NOT be its type in code, in a column or in a
    conversion on the way.
2. **In JSON** a decimal number is a JSON number (`"amount": 101.25`), which is exact as text. Its
    reader MUST read it as a decimal and its writer MUST write the digits of the decimal. The
    default JSON readers and writers of most stacks (for example Python's `json`, Django REST
    framework, Django's `JSONField`, `JSON.parse`) go through a binary float, and MUST be configured or
    replaced wherever a decimal number crosses them, the clients of a service included.
3. **Range and decimals are contract.** Every decimal field MUST document its range and its
    number of decimals (`minimum`, `exclusiveMaximum`, "at most 6 decimals"). A value outside
    them MUST answer `400 VAL_001`; it MUST NOT be rounded or truncated to fit.
4. **Rounding** of money MUST happen only where a business rule says so (an invoice line, a tax),
    in decimal arithmetic, to the decimals and with the rounding mode the rule names (half-up,
    half-even), never in the default context of a library.

Tests: each decimal field is sent at the top of its range with all its decimals, and read back
unchanged from the response and from a later read.
