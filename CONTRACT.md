# Opening hours component

## Purpose and facilities
A shop that takes bookings opens on some days, in one or two windows a day, and may switch between weeks (summer and winter hours). This component holds those weeks as data (`BookingCalendar`: a time zone, schedules, a default schedule), keeps which schedule is in force, and answers the questions every booking page asks: which days are closed, the first date a customer may book, whether a date and time can be booked (`INVALID_FORMAT`, `TOO_SOON`, `CLOSED_DAY`, `OUTSIDE_HOURS`). It also does the wall-clock arithmetic the other booking components share: today in the shop's zone, the instant a wall-clock time names, the offset and the time an instant shows, in any IANA zone and on the days the clocks change, with `Intl.DateTimeFormat` only. The same hours give the schema.org `openingHours` texts for search engines and the summary shown on the contact page.

Facilities: `opening-hours` (Weekly schedules, the schedule in force, bookable dates and times, time zone arithmetic, schema.org opening hours and a summary in words).

## User inputs
`leadDays` is the number of whole days between today and the first bookable date: 1 (the default) books from tomorrow, 0 allows bookings later today. The hours themselves are shop content: the application passes a `BookingCalendar` it keeps with its other content.

- `leadDays` (integer; optional; default `1`)

## Artefacts and dependencies
`component.json` maps every `implementation/` source into `components/opening-hours/`:

- `implementation/server/active-schedule.ts` -> `components/opening-hours/server/active-schedule.ts`
- `implementation/server/index.ts` -> `components/opening-hours/server/index.ts`
- `implementation/web/hours.ts` -> `components/opening-hours/web/hours.ts`
- `implementation/web/index.ts` -> `components/opening-hours/web/index.ts`
- `implementation/web/settings.ts` -> `components/opening-hours/web/settings.ts`
- `implementation/web/zone.ts` -> `components/opening-hours/web/zone.ts`

Dependencies: none.
`tools.lock.json` pins verification tools: node 26.5. Licence: `Apache-2.0` (`LICENCE`, `NOTICE`).

## Provided interfaces
- `interfaces/opening-hours.json` defines `opening-hours` (com.clodhub/opening-hours) version 1.0.0.

## Required interfaces
- `records` (com.clodhub/records) version 1.0.0, supplied by the recipe or application (optional; may stay unconnected).

## Integration
Pure functions on the web and the server: `web/index.ts` for pages, `server/index.ts` for routes (it re-exports the web module and adds `createActiveSchedule`). The application validates its calendar with `validateCalendar` when it loads its content, creates one `createActiveSchedule({ records, calendar })` per server process and gives `get()` and `set(id)` to its pages and its staff route. The optional `records` requirement is a records store; the choice is kept in its `settings` collection, document `activeSchedule`. Without a store the choice lasts as long as the process. Other components take this module as an argument where they need zone arithmetic (appointment-slots requires it as `opening-hours`).

## Visual definition and connected examples
`visual/definition.json` maps its ports to the provided and required interfaces. `visual/examples/connected.json` connects the component to an illustrative application consumer. Both image formats and a text description are retained under `visual/output/`.

## Infrastructure
No service or account. With a records store, one document in the `settings` collection.

## Verification
`tests/web.test.ts` checks the settings template, every exported function, Example Studio's two weeks giving their schema.org texts and words, daylight saving changes in Madrid (29 March and 25 October 2026), Sydney (4 October and 5 April 2026) and Santiago (a change at midnight), weekdays in Auckland, the active schedule kept in a records store, read by a second process and carried through an export and import, the fall-back to the default schedule, and the example. The class suite (`classes/opening-hours-class/check.mjs`) checks the same contract against any implementation.

- `node --test tests/web.test.ts` (web, required-local; tools: node 26.5)

## Scenarios and presentation
Example Studio in Madrid opens Monday to Thursday in two windows and on Saturday morning, and switches to summer hours in July from its staff page; the booking form starts on the first open day and refuses Sunday; the contact page shows `Mon–Thu: 09:00–14:00, 16:00–19:00 | ...` and the page's structured data carries `Mo-Th 09:00-14:00`. A shop in Sydney uses the same component with `Australia/Sydney`.

## Updates and removal
Patch updates replace the files only. The `activeSchedule` document keeps its shape (`interfaces/active-schedule.schema.json`); removing the component leaves it in the store, where it does no harm.
