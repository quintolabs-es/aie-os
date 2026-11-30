A time value is one of two kinds, chosen by what it means: an instant, a point on the timeline
(`created_at`), or a calendar date, a day with a business meaning (`contract_effective_date`).
There is no third shape: no date-time at midnight for a date, no date for an instant, no epoch
number, no string in another format.

1. **An instant** MUST be stored in UTC, exchanged in the API and in payloads as RFC 3339 in UTC
    with `Z` (`2026-10-08T09:31:58Z`; any offset accepted on input), and displayed in the viewer's
    time zone, the browser's. Its field name ends in `_at`.
2. **A calendar date** MUST be stored as a date, not as a date-time, exchanged as `YYYY-MM-DD`,
    and displayed as it is: no time, no time zone, the year, month and day never change. Its field
    name ends in `_date`.
3. **From an instant to a date, once.** A date that is born from an instant MUST be derived by a
    rule written in the definition of the attribute: which instant, read in which time zone (the
    zone of a contract, of the account, the viewer's browser, or UTC). The rule is
    deterministic: the same instant always gives the same date. The derivation happens when the
    fact is recorded; from then on the date is a value that no time zone, of a server, of a viewer
    or of another service, MUST change, and it crosses every boundary as `YYYY-MM-DD`. The model
    is a birth date: read once in the zone of the place of birth, the same everywhere afterwards,
    whatever the calendar said elsewhere at that moment.
4. **A time zone** MUST be an IANA identifier (`Europe/Madrid`), never an offset or an
    abbreviation; a zone that belongs to an object is stored with it.
5. **Arithmetic.** A date moves in calendar units (12 months from `2026-06-10` end on
    `2027-06-09`), an instant in durations. A day is not 24 hours, and it does not always begin at
    00:00: a clock change at midnight skips it (in `America/Sao_Paulo`, 2018-11-04 began at 01:00).
    The instant where a day begins or ends in a zone MUST come from the date-time library of the
    platform, never from a midnight written by hand or 24 hours added to the previous one. An
    instant and a date are compared only through the date's derivation rule.
6. **A future local time** (09:00 in `Europe/Madrid` on the day of the renewal) MUST be stored as
    its date, its time of day (`HH:MM:SS`) and its zone, three values with the rules above, never
    as an instant computed up front: the rules of a zone change, and an instant computed before its
    day is wrong when they do. It becomes an instant when it is due.

A business date never comes from the clock of the server, a "today" read in a zone nobody chose,
but from an instant read in the zone of the rule. A filter by day on an instant field takes instant
bounds from the caller; the service does not pick a zone. In the browser a date is shown and edited
as the `YYYY-MM-DD` it is, never through an instant; a date picker gives and takes it unchanged:
that is the rule of a date born in the browser, the viewer's zone. A "today" filter on an instant
field sends instant bounds computed in the viewer's zone.

Tests: a derivation rule is tested with an instant near midnight, where the day in the rule's zone
differs from the day in UTC; tests that render dates run in a non-UTC zone at least once.
