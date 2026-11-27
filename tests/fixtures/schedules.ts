// Example Studio's two weeks as data, and the schema.org texts they give, written out by hand from the rules.
import type { BookingCalendar, WeekHours } from "../../implementation/web/index.ts";

const day = (...windows: Array<[string, string]>) => windows.map(([open, close]) => ({ open, close }));

// Closed on Sundays and Mondays; two windows from Tuesday to Friday.
export const regular: WeekHours = {
  "0": [],
  "1": [],
  "2": day(["09:30", "13:30"], ["16:00", "19:30"]),
  "3": day(["09:30", "13:30"], ["16:00", "19:30"]),
  "4": day(["09:30", "13:30"], ["16:00", "19:30"]),
  "5": day(["09:30", "13:30"], ["16:00", "19:30"]),
  "6": day(["09:00", "14:00"]),
};

// The days alternate; Monday is by appointment.
export const quiet: WeekHours = {
  "0": [],
  "1": [],
  "2": day(["11:00", "19:00"]),
  "3": day(["08:30", "16:30"]),
  "4": day(["11:00", "19:00"]),
  "5": day(["08:30", "16:30"]),
  "6": day(["09:00", "13:00"]),
};

export const schemaOrg = {
  regular: ["Tu-Fr 09:30-13:30", "Tu-Fr 16:00-19:30", "Sa 09:00-14:00"],
  quiet: ["Tu 11:00-19:00", "We 08:30-16:30", "Th 11:00-19:00", "Fr 08:30-16:30", "Sa 09:00-13:00"],
};

export const calendar: BookingCalendar = {
  timeZone: "Europe/Madrid",
  schedules: [
    { id: "regular", name: { en: "Regular hours", es: "Horario habitual" }, hours: regular },
    { id: "quiet", name: { en: "Quiet season", es: "Temporada tranquila" }, hours: quiet, byAppointmentDays: [1] },
  ],
  defaultSchedule: "regular",
};
