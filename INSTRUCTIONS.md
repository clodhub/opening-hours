# Opening hours instructions

## For the agent
Select this component for the opening-hours slot of any shop that takes bookings. Leave `leadDays` at the recipe's answer (1 unless the owner accepts bookings for later the same day). Connect the records store to the optional `records` port when the shop has one, so every server process sees the same schedule. Write the shop's weeks into the application's content as a `BookingCalendar` (time zone from the shop's answers) and check it with `validateCalendar` in the application's content test.

- Select package `pkg:clod/com.clodhub/opening-hours` version `0.1.0`.
- Settings to configure:
  - `leadDays` (integer; optional; default `1`)
- Connect the provided `opening-hours` (com.clodhub/opening-hours 1.0.0) to appointment-slots and to reservations.
- Connect `records` (com.clodhub/records 1.0.0) from the records component when the shop has one; the port is optional, and without it the schedule in force lasts as long as the server process.
- No accounts or keys are needed.

## For the developer
Keep the calendar with the shop's content, for example `content/hours.json`: `{ "timeZone": "Europe/Madrid", "defaultSchedule": "standard", "schedules": [{ "id": "standard", "name": { "en": "Standard hours" }, "hours": { "1": [{ "open": "09:00", "close": "14:00" }] } }] }`. Days are "0" (Sunday) to "6" (Saturday); a missing day is closed; windows are in order; `byAppointmentDays` lists closed days open by appointment. Render the contact page's hours with `describeHours(schedule, { language, byAppointment, closed })` and the JSON-LD `openingHours` with `openingHoursSpecification(schedule.hours)`. Guard the staff route that calls `set(id)` (staff-access).

## How to check
From the component directory:

- `node --test tests/web.test.ts` (web, required-local; tools: node 26.5)
- `python3 -m clod review <digest> --store STORE --policy POLICY --trusted --allow-network` runs the packaged checks.
