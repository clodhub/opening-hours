# Source mapping

Reference revision: `219d7dc979278f850fe0efd83c5e11eee26c3217` of `george-mcintyre/totalsculpt` (the totalsculpt.com web monorepo). Paths below are relative to that repository's root.

- `implementation/web/zone.ts` <- `web/apps/beauty-center/src/lib/booking-rules.ts:45-78,137-169` (getDayOfWeek, madridToday, the date arithmetic of earliestBookableDate, offsetMinutes, madridDateTimeToUtc), `web/apps/beauty-center/src/lib/google-calendar.ts:25-43` (madridOffset), `:220-222` (formatTime).
  - Generalised: `Europe/Madrid` becomes a time zone argument (any IANA zone, still with `Intl.DateTimeFormat` only); `dayOfWeek` is the calendar weekday of the date in every zone; offsets keep their minutes (`+05:30`); a local time skipped when the clocks go forward reads with the offset before the change, as the source's two-step correction did, and a local time that happens twice when they go back is its first occurrence; dates and times are checked and a bad one throws `RangeError`; `24:00` is accepted as a closing time.
  - No imports, so appointment-slots carries a byte copy for its tests and class check.
- `implementation/web/hours.ts` <- `web/apps/beauty-center/src/lib/booking-rules.ts:3-43,70-135` (BusinessHours, the two schedules and the by-appointment days, closedDaysOf, earliestBookableDate, firstBookableDate, validateBookingDateTime), `web/apps/beauty-center/src/app/[locale]/layout.tsx:15-18` (OPENING_HOURS, written by hand), `web/apps/beauty-center/messages/en.json:45-46` and `messages/es.json:45-46` (the hours in words, written by hand).
  - Generalised: the schedule ids `peak` and `offpeak` and their weeks become data (`BookingCalendar` with any number of named schedules, validated by `validateCalendar`); one day of lead time becomes the `leadDays` setting, and with no lead days a booking must also start after now; a missing day is closed (the source listed only the days it wrote); the schema.org texts (`openingHoursSpecification`) and the summary in words (`describeHours`, day names from `Intl.DateTimeFormat` in any language) are derived from the hours; the derivation is tested on Example Studio's two weeks.
  - Left behind: the source's two weeks and its wording, which are shop content.
- `implementation/web/settings.ts`: new; the settings template clod renders at install.
- `implementation/web/index.ts`: new; the web entry module.
- `implementation/server/active-schedule.ts` <- `web/apps/beauty-center/src/lib/settings.ts:1-28` (getActiveSchedule, setActiveSchedule), `web/apps/beauty-center/src/lib/collections.ts:221-230` (the settings collection), `web/apps/beauty-center/src/app/api/schedule/route.ts:11-19` (the check of the schedule id), `web/apps/beauty-center/src/app/api/availability/route.ts:12-22` (the schedule information).
  - Generalised: the MongoDB collection becomes an optional records store passed in (collection `settings`, document `activeSchedule`, exported as constants); without one the choice is kept by the object; an unknown id is `UNKNOWN_SCHEDULE` instead of an HTTP 400; the time comes from `now`; read errors go to `onError`.
  - Left behind: the route's PIN check (staff-access), `revalidatePath` (the application's), and the HTTP responses.
- `implementation/server/index.ts`: new; the server entry module (the web module plus the active schedule).
- `tests/fixtures/schedules.ts`: new; Example Studio's two weeks as data, with their schema.org texts.
- `tests/fixtures/source-rules.ts`: generated; the results of the source's own `booking-rules.ts` and `madridOffset` for Madrid on Example Studio's two weeks, run on a copy of the source outside the package.
- `tests/fixtures/records.ts`: a byte copy of `components/memory-records/implementation/server/engine.ts`.
- `tests/web.test.ts`, `tests/render.ts`, `examples/consumer.ts`: new (`tests/render.ts` from memory-records).
