import { checkBooking, describeHours, firstBookableDate, openingHoursSpecification, type BookingCalendar } from "../implementation/web/index.ts";
import { createActiveSchedule } from "../implementation/server/index.ts";

// Example Studio's two weeks: the standard one, and a summer one with Sunday by appointment.
export const calendar: BookingCalendar = {
  timeZone: "Europe/Madrid",
  schedules: [
    {
      id: "standard",
      name: { en: "Standard hours", es: "Horario habitual" },
      hours: {
        "1": [{ open: "09:00", close: "14:00" }, { open: "16:00", close: "19:00" }],
        "2": [{ open: "09:00", close: "14:00" }, { open: "16:00", close: "19:00" }],
        "3": [{ open: "09:00", close: "14:00" }, { open: "16:00", close: "19:00" }],
        "4": [{ open: "09:00", close: "14:00" }, { open: "16:00", close: "19:00" }],
        "5": [{ open: "09:00", close: "14:00" }],
        "6": [{ open: "10:00", close: "13:00" }],
      },
    },
    {
      id: "summer",
      name: { en: "Summer hours", es: "Horario de verano" },
      hours: { "1": [{ open: "08:00", close: "15:00" }], "2": [{ open: "08:00", close: "15:00" }], "3": [{ open: "08:00", close: "15:00" }], "4": [{ open: "08:00", close: "15:00" }] },
      byAppointmentDays: [0],
    },
  ],
  defaultSchedule: "standard",
};

// The shop page shows the hours in words and in its structured data; the booking form starts on the first open day
// and checks the chosen time before asking for payment.
export async function studioHours(now: () => Date) {
  const active = createActiveSchedule({ calendar, now });
  await active.set("summer");
  const { schedule } = await active.get();
  const first = firstBookableDate(schedule.hours, calendar.timeZone, 1, now);
  return {
    summary: describeHours(schedule, { language: "en", byAppointment: "by appointment", closed: "closed" }),
    openingHours: openingHoursSpecification(schedule.hours),
    first,
    atNine: checkBooking(first, "09:00", schedule.hours, { timeZone: calendar.timeZone, leadDays: 1, now }),
    atFour: checkBooking(first, "16:00", schedule.hours, { timeZone: calendar.timeZone, leadDays: 1, now }),
  };
}
