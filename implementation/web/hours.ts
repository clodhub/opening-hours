import { addDays, dayOfWeek, isDate, isTime, today, zonedInstant } from "./zone.ts";
import { rawSettings } from "./settings.ts";

export type LocalText = Record<string, string>;
export type Window = { open: string; close: string };
/** Opening windows by day of the week, keys "0" (Sunday) to "6" (Saturday); a missing or empty day is closed. */
export type WeekHours = Record<string, Window[]>;
export type Schedule = { id: string; name?: LocalText; hours: WeekHours; byAppointmentDays?: number[] };
export type BookingCalendar = { timeZone: string; schedules: Schedule[]; defaultSchedule: string };
export type BookingCheck = { ok: true } | { ok: false; code: "INVALID_FORMAT" | "TOO_SOON" | "CLOSED_DAY" | "OUTSIDE_HOURS" };
export type OpeningHoursSettings = { leadDays: number };

const SLUG = /^[a-z][a-z0-9-]{0,63}$/;
const CLOSE = /^(?:(?:[01]\d|2[0-3]):[0-5]\d|24:00)$/;
// Monday first, as ISO 8601 and schema.org write a week.
const WEEK = [1, 2, 3, 4, 5, 6, 0];
const SCHEMA_DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const EN_DASH = "\u2013";

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const windowsOf = (hours: WeekHours, day: number): Window[] => hours[String(day)] ?? [];

function validZone(name: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: name });
    return true;
  } catch {
    return false;
  }
}

function unknownFields(value: Record<string, unknown>, allowed: string[], where: string): string[] {
  return Object.keys(value).filter((key) => !allowed.includes(key)).map((key) => `${where}${key}: unknown field`);
}

function hoursProblems(hours: unknown, where: string): string[] {
  if (!isObject(hours)) return [`${where}: must be an object of opening windows by day, "0" (Sunday) to "6" (Saturday)`];
  const problems: string[] = [];
  for (const [day, windows] of Object.entries(hours)) {
    const at = `${where}.${day}`;
    if (!/^[0-6]$/.test(day)) {
      problems.push(`${at}: days must be "0" (Sunday) to "6" (Saturday)`);
      continue;
    }
    if (!Array.isArray(windows)) {
      problems.push(`${at}: must be a list of windows`);
      continue;
    }
    let previous = "";
    windows.forEach((window, index) => {
      const place = `${at}[${index}]`;
      if (!isObject(window) || Object.keys(window).length !== 2 || !isTime(window.open) || typeof window.close !== "string" || !CLOSE.test(window.close)) {
        problems.push(`${place}: must be { open, close } with times HH:MM (close may be 24:00)`);
        return;
      }
      if (window.open >= window.close) problems.push(`${place}: open must come before close`);
      if (window.open < previous) problems.push(`${place}: windows must be in order without overlapping`);
      previous = window.close;
    });
  }
  return problems;
}

function scheduleProblems(schedule: unknown, where: string): string[] {
  if (!isObject(schedule)) return [`${where}: must be a schedule object`];
  const problems = unknownFields(schedule, ["id", "name", "hours", "byAppointmentDays"], `${where}.`);
  if (typeof schedule.id !== "string" || !SLUG.test(schedule.id)) problems.push(`${where}.id: must be lower-case letters, digits and hyphens, starting with a letter`);
  if (schedule.name !== undefined && (!isObject(schedule.name) || !Object.values(schedule.name).every((text) => typeof text === "string"))) {
    problems.push(`${where}.name: must be text by language code`);
  }
  problems.push(...hoursProblems(schedule.hours, `${where}.hours`));
  const days = schedule.byAppointmentDays;
  if (days !== undefined) {
    if (!Array.isArray(days) || !days.every((day) => Number.isInteger(day) && day >= 0 && day <= 6) || new Set(days).size !== days.length) {
      problems.push(`${where}.byAppointmentDays: must be different days of the week, 0 (Sunday) to 6 (Saturday)`);
    } else if (isObject(schedule.hours)) {
      for (const day of days) {
        const windows = (schedule.hours as Record<string, unknown>)[String(day)];
        if (Array.isArray(windows) && windows.length) problems.push(`${where}.byAppointmentDays: day ${day} has opening windows, so it is not by appointment only`);
      }
    }
  }
  return problems;
}

/** Every problem with a booking calendar; an empty list means it is valid. */
export function validateCalendar(value: unknown): string[] {
  if (!isObject(value)) return ["the calendar must be an object with timeZone, schedules and defaultSchedule"];
  const problems = unknownFields(value, ["timeZone", "schedules", "defaultSchedule"], "");
  if (typeof value.timeZone !== "string" || !validZone(value.timeZone)) problems.push("timeZone: must be an IANA time zone");
  const ids = new Set<string>();
  if (!Array.isArray(value.schedules) || value.schedules.length === 0) {
    problems.push("schedules: must be a list of at least one schedule");
  } else {
    value.schedules.forEach((schedule, index) => {
      problems.push(...scheduleProblems(schedule, `schedules[${index}]`));
      if (isObject(schedule) && typeof schedule.id === "string") {
        if (ids.has(schedule.id)) problems.push(`schedules[${index}].id: ${schedule.id} is used twice`);
        ids.add(schedule.id);
      }
    });
  }
  if (typeof value.defaultSchedule !== "string" || !ids.has(value.defaultSchedule)) problems.push("defaultSchedule: must name one of the schedules");
  return problems;
}

/** The schedule with this id, or the calendar's default schedule when the id is missing or unknown. */
export function scheduleFor(calendar: BookingCalendar, id?: string | null): Schedule {
  const found = calendar.schedules.find((schedule) => schedule.id === id) ?? calendar.schedules.find((schedule) => schedule.id === calendar.defaultSchedule);
  if (!found) throw new RangeError(`defaultSchedule ${calendar.defaultSchedule} names none of the schedules`);
  return found;
}

/** Days of the week (0 Sunday to 6 Saturday) with no opening window. */
export function closedDays(hours: WeekHours): number[] {
  return [0, 1, 2, 3, 4, 5, 6].filter((day) => windowsOf(hours, day).length === 0);
}

/** The opening windows of a date. */
export function windowsOn(hours: WeekHours, date: string): Window[] {
  return windowsOf(hours, dayOfWeek(date));
}

/** The first date a booking may take: today on the zone's wall clock plus the lead days. */
export function earliestBookableDate(timeZone: string, leadDays: number, now?: () => Date): string {
  if (!Number.isInteger(leadDays) || leadDays < 0) throw new RangeError(`leadDays is a whole number of days, at least 0: ${String(leadDays)}`);
  return addDays(today(timeZone, now), leadDays);
}

/** The first open date from the earliest bookable date, looking a week ahead; the earliest bookable date when none is open. */
export function firstBookableDate(hours: WeekHours, timeZone: string, leadDays: number, now?: () => Date): string {
  const earliest = earliestBookableDate(timeZone, leadDays, now);
  let candidate = earliest;
  for (let day = 0; day < 7; day++) {
    if (windowsOn(hours, candidate).length) return candidate;
    candidate = addDays(candidate, 1);
  }
  return earliest;
}

/** Whether a booking may start at a date and time: far enough ahead, on an open day, inside an opening window. */
export function checkBooking(date: unknown, time: unknown, hours: WeekHours, options: { timeZone: string; leadDays: number; now?: () => Date }): BookingCheck {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || typeof time !== "string" || !/^\d{2}:\d{2}$/.test(time)) {
    return { ok: false, code: "INVALID_FORMAT" };
  }
  if (!isDate(date) || !isTime(time)) return { ok: false, code: "INVALID_FORMAT" };
  const at = (options.now ?? (() => new Date()))();
  const now = () => at;
  if (date < earliestBookableDate(options.timeZone, options.leadDays, now) || zonedInstant(date, time, options.timeZone).getTime() <= at.getTime()) {
    return { ok: false, code: "TOO_SOON" };
  }
  const windows = windowsOn(hours, date);
  if (windows.length === 0) return { ok: false, code: "CLOSED_DAY" };
  if (!windows.some((window) => window.open <= time && time < window.close)) return { ok: false, code: "OUTSIDE_HOURS" };
  return { ok: true };
}

const sameWindows = (a: Window[], b: Window[]) => a.length === b.length && a.every((window, index) => window.open === b[index].open && window.close === b[index].close);

/** The schema.org openingHours texts of a week ("Tu-Fr 09:30-13:30"): runs of days with the same windows share a range. */
export function openingHoursSpecification(hours: WeekHours): string[] {
  const out: string[] = [];
  for (let start = 0; start < WEEK.length;) {
    const windows = windowsOf(hours, WEEK[start]);
    let end = start;
    while (end + 1 < WEEK.length && sameWindows(windowsOf(hours, WEEK[end + 1]), windows)) end++;
    const days = start === end ? SCHEMA_DAYS[WEEK[start]] : `${SCHEMA_DAYS[WEEK[start]]}-${SCHEMA_DAYS[WEEK[end]]}`;
    for (const window of windows) out.push(`${days} ${window.open}-${window.close}`);
    start = end + 1;
  }
  return out;
}

function dayNames(language: string): string[] {
  const format = new Intl.DateTimeFormat(language, { weekday: "short", timeZone: "UTC" });
  // 1 January 2023 was a Sunday.
  return [0, 1, 2, 3, 4, 5, 6].map((day) => {
    const name = format.format(new Date(Date.UTC(2023, 0, 1 + day)));
    return name.charAt(0).toLocaleUpperCase(language) + name.slice(1);
  });
}

// Three or more days in a row become a range ("Mon–Fri"); others are listed ("Mon, Wed, Fri").
function dayList(days: number[], names: string[]): string {
  const positions = days.map((day) => WEEK.indexOf(day));
  const parts: string[] = [];
  for (let start = 0; start < positions.length;) {
    let end = start;
    while (end + 1 < positions.length && positions[end + 1] === positions[end] + 1) end++;
    if (end - start >= 2) parts.push(`${names[days[start]]}${EN_DASH}${names[days[end]]}`);
    else for (let index = start; index <= end; index++) parts.push(names[days[index]]);
    start = end + 1;
  }
  return parts.join(", ");
}

/**
 * The opening hours in words for one language ("Tue–Fri: 09:30–13:30, 16:00–19:30 | Sat: 09:00–14:00"): days with the
 * same windows share an entry. Days open by appointment show `byAppointment` and closed days show `closed`; days without
 * such a text are left out. French puts a no-break space before the colon.
 */
export function describeHours(schedule: Schedule, options: { language: string; byAppointment?: string; closed?: string }): string {
  const names = dayNames(options.language);
  const appointment = new Set(schedule.byAppointmentDays ?? []);
  const groups: Array<{ key: string; days: number[]; text: string | undefined }> = [];
  for (const day of WEEK) {
    const windows = windowsOf(schedule.hours, day);
    const entry = windows.length
      ? { key: windows.map((window) => `${window.open}-${window.close}`).join(" "), text: windows.map((window) => `${window.open}${EN_DASH}${window.close}`).join(", ") }
      : appointment.has(day) && options.byAppointment !== undefined
        ? { key: "by appointment", text: options.byAppointment }
        : { key: "closed", text: options.closed };
    const group = groups.find((item) => item.key === entry.key);
    if (group) group.days.push(day);
    else groups.push({ key: entry.key, days: [day], text: entry.text });
  }
  const colon = new Intl.Locale(options.language).language === "fr" ? "\u00a0: " : ": ";
  return groups.filter((group) => group.text !== undefined).map((group) => `${dayList(group.days, names)}${colon}${group.text}`).join(" | ");
}

export const DEFAULT_SETTINGS: OpeningHoursSettings = { leadDays: 1 };

// A value still in its {{name}} form (the source, before installation renders it) takes the default.
const unrendered = (value: unknown) => typeof value === "string" && /^\{\{[A-Za-z][A-Za-z0-9_.-]*\}\}$/.test(value);

/** Converts and checks raw settings (text as rendered, or numbers); throws RangeError for a value out of range. */
export function settingsFrom(raw: { leadDays?: unknown }): OpeningHoursSettings {
  const value = raw.leadDays === undefined || unrendered(raw.leadDays) ? DEFAULT_SETTINGS.leadDays
    : typeof raw.leadDays === "string" && /^\d+$/.test(raw.leadDays) ? Number(raw.leadDays) : raw.leadDays;
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > 365) throw new RangeError("leadDays is a whole number of days from 0 to 365");
  return { leadDays: value };
}

export const installedSettings = (): OpeningHoursSettings => settingsFrom(rawSettings);
