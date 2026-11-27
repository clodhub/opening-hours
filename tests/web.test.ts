import assert from "node:assert/strict";
import test from "node:test";
import * as web from "../implementation/web/index.ts";
import * as server from "../implementation/server/index.ts";
import {
  ACTIVE_SCHEDULE_ID, DEFAULT_SETTINGS, SETTINGS_COLLECTION, addDays, checkBooking, closedDays, createActiveSchedule, dayOfWeek, describeHours,
  earliestBookableDate, firstBookableDate, installedSettings, isDate, isTime, offsetOf, openingHoursSpecification, scheduleFor, settingsFrom,
  today, validateCalendar, wallTime, windowsOn, zonedInstant,
} from "../implementation/server/index.ts";
import { createStore } from "./fixtures/records.ts";
import { calendar, quiet, regular, schemaOrg } from "./fixtures/schedules.ts";
import * as source from "./fixtures/source-rules.ts";
import { importRendered, placeholders } from "./render.ts";
import { studioHours } from "../examples/consumer.ts";

const template = new URL("../implementation/web/settings.ts", import.meta.url);
const at = (iso: string) => () => new Date(iso);
const MADRID = "Europe/Madrid";
const SYDNEY = "Australia/Sydney";

test("the settings template names only leadDays and renders to the defaults", async () => {
  assert.deepEqual(placeholders(template), ["leadDays"]);
  // The default declared in authoring/spec.json collect.
  const rendered = await importRendered<{ rawSettings: Record<string, string> }>(template, { leadDays: 1 });
  assert.deepEqual(rendered.rawSettings, { leadDays: "1" });
  assert.deepEqual(settingsFrom(rendered.rawSettings), DEFAULT_SETTINGS);
  assert.deepEqual(installedSettings(), { leadDays: 1 });
  assert.deepEqual(settingsFrom({ leadDays: "0" }), { leadDays: 0 });
  assert.deepEqual(settingsFrom({ leadDays: 14 }), { leadDays: 14 });
  for (const bad of ["-1", "366", "1.5", "soon", 2.5, true]) assert.throws(() => settingsFrom({ leadDays: bad }), RangeError);
});

test("the web and server entry modules offer the same functions", () => {
  for (const [name, value] of Object.entries(web)) assert.equal((server as Record<string, unknown>)[name], value, name);
  assert.deepEqual(Object.keys(server).filter((name) => !(name in web)).sort(), ["ACTIVE_SCHEDULE_ID", "SETTINGS_COLLECTION", "createActiveSchedule"]);
});

test("validateCalendar accepts Example Studio's two weeks and lists every problem of a broken calendar", () => {
  assert.deepEqual(validateCalendar(calendar), []);
  assert.deepEqual(validateCalendar({ timeZone: "Australia/Sydney", schedules: [{ id: "only", hours: { "3": [{ open: "09:00", close: "24:00" }] } }], defaultSchedule: "only" }), []);
  assert.deepEqual(validateCalendar(null), ["the calendar must be an object with timeZone, schedules and defaultSchedule"]);
  assert.deepEqual(validateCalendar({
    timeZone: "Mars/Olympus", colour: "gold",
    schedules: [
      { id: "Regular", hours: { "7": [], "1": [{ open: "15:00", close: "10:00" }, { open: "09:00", close: "24:00" }], "2": [{ open: "9:00", close: "12:00" }] }, byAppointmentDays: [1] },
      { id: "regular", hours: {}, byAppointmentDays: [0, 0], extra: true },
      { id: "regular", hours: [], name: { en: 1 } },
    ],
    defaultSchedule: "missing",
  }), [
    "colour: unknown field",
    "timeZone: must be an IANA time zone",
    "schedules[0].id: must be lower-case letters, digits and hyphens, starting with a letter",
    "schedules[0].hours.1[0]: open must come before close",
    "schedules[0].hours.1[1]: windows must be in order without overlapping",
    "schedules[0].hours.2[0]: must be { open, close } with times HH:MM (close may be 24:00)",
    "schedules[0].hours.7: days must be \"0\" (Sunday) to \"6\" (Saturday)",
    "schedules[0].byAppointmentDays: day 1 has opening windows, so it is not by appointment only",
    "schedules[1].extra: unknown field",
    "schedules[1].byAppointmentDays: must be different days of the week, 0 (Sunday) to 6 (Saturday)",
    "schedules[2].name: must be text by language code",
    "schedules[2].hours: must be an object of opening windows by day, \"0\" (Sunday) to \"6\" (Saturday)",
    "schedules[2].id: regular is used twice",
    "defaultSchedule: must name one of the schedules",
  ]);
});

test("scheduleFor falls back to the default schedule like the source's getActiveSchedule", () => {
  assert.equal(scheduleFor(calendar, "quiet").id, "quiet");
  assert.equal(scheduleFor(calendar, "winter").id, "regular");
  assert.equal(scheduleFor(calendar, null).id, "regular");
  assert.equal(scheduleFor(calendar).id, "regular");
  assert.throws(() => scheduleFor({ ...calendar, defaultSchedule: "none" }, "x"), RangeError);
});

test("closedDays and windowsOn read the week, a missing day being closed", () => {
  assert.deepEqual(closedDays(regular), [0, 1]);
  assert.deepEqual(closedDays(quiet), [0, 1]);
  assert.deepEqual(closedDays({ "2": [{ open: "09:00", close: "13:00" }] }), [0, 1, 3, 4, 5, 6]);
  assert.deepEqual(windowsOn(regular, "2026-03-03"), [{ open: "09:30", close: "13:30" }, { open: "16:00", close: "19:30" }]);
  assert.deepEqual(windowsOn(regular, "2026-03-02"), []);
  assert.deepEqual(windowsOn(regular, "2026-03-01"), []);
  assert.deepEqual(windowsOn({}, "2026-03-04"), []);
});

test("dayOfWeek is the calendar weekday, also in zones more than twelve hours ahead of UTC", () => {
  assert.equal(dayOfWeek("2026-03-01"), 0);
  assert.equal(dayOfWeek("2026-03-02"), 1);
  assert.equal(dayOfWeek("2026-03-07"), 6);
  assert.equal(dayOfWeek("2028-02-29"), 2);
  // The weekday is the date's own, whatever the zone: noon UTC on 5 January 2026 is already Tuesday in Auckland.
  const noonUtcInAuckland = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "Pacific/Auckland" }).format(new Date("2026-01-05T12:00:00Z"));
  assert.equal(noonUtcInAuckland, "Tue");
  assert.equal(dayOfWeek("2026-01-05"), 1);
  assert.throws(() => dayOfWeek("2026-02-30"), RangeError);
});

test("isDate and isTime recognise wall-clock dates and times", () => {
  assert.equal(isDate("2026-03-02"), true);
  assert.equal(isDate("2026-02-29"), false);
  assert.equal(isDate("2028-02-29"), true);
  assert.equal(isDate("2026-3-2"), false);
  assert.equal(isDate(20260302), false);
  assert.equal(isTime("00:00"), true);
  assert.equal(isTime("23:59"), true);
  assert.equal(isTime("24:00"), false);
  assert.equal(isTime("9:00"), false);
  assert.equal(isTime("12:60"), false);
});

test("today and addDays work on the zone's wall clock", () => {
  // The date on Madrid's wall clock, whatever the server's own zone.
  assert.equal(today(MADRID, at("2026-03-02T22:59:00Z")), "2026-03-02");
  assert.equal(today(MADRID, at("2026-03-02T23:00:00Z")), "2026-03-03");
  assert.equal(today(MADRID, at("2026-07-01T21:59:00Z")), "2026-07-01");
  assert.equal(today(MADRID, at("2026-07-01T22:00:00Z")), "2026-07-02");
  assert.equal(today("Pacific/Auckland", at("2026-01-04T12:30:00Z")), "2026-01-05");
  assert.equal(today("America/Los_Angeles", at("2026-01-05T07:30:00Z")), "2026-01-04");
  assert.equal(typeof today(MADRID), "string");
  assert.equal(addDays("2026-01-31", 1), "2026-02-01");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
  assert.equal(addDays("2026-03-29", 0), "2026-03-29");
  assert.throws(() => addDays("2026-03-01", 0.5), RangeError);
  assert.throws(() => addDays("01/03/2026", 1), RangeError);
});

test("earliestBookableDate and firstBookableDate count lead days from the zone's today", () => {
  assert.equal(earliestBookableDate(MADRID, 1, at("2026-03-02T22:59:00Z")), "2026-03-03");
  assert.equal(earliestBookableDate(MADRID, 1, at("2026-03-02T23:00:00Z")), "2026-03-04");
  assert.equal(earliestBookableDate(MADRID, 0, at("2026-03-02T10:00:00Z")), "2026-03-02");
  assert.equal(earliestBookableDate(MADRID, 3, at("2026-12-30T10:00:00Z")), "2027-01-02");
  assert.throws(() => earliestBookableDate(MADRID, -1), RangeError);
  // Saturday: tomorrow is a closed Sunday and Monday is closed too, so the first bookable date is Tuesday.
  assert.equal(firstBookableDate(regular, MADRID, 1, at("2026-03-07T10:00:00Z")), "2026-03-10");
  assert.equal(firstBookableDate(regular, MADRID, 1, at("2026-03-04T10:00:00Z")), "2026-03-05");
  assert.equal(firstBookableDate({}, MADRID, 1, at("2026-03-04T10:00:00Z")), "2026-03-05");
});

test("checkBooking keeps the source's codes and their order", () => {
  const options = { timeZone: MADRID, leadDays: 1, now: at("2026-03-02T10:00:00Z") };
  assert.deepEqual(checkBooking("2026-03-03", "09:30", regular, options), { ok: true });
  assert.deepEqual(checkBooking("2026-03-03", "13:29", regular, options), { ok: true });
  assert.deepEqual(checkBooking("2026-03-03", "17:00", regular, options), { ok: true });
  for (const [date, time] of [["2026-03-3", "10:00"], ["2026-03-03", "9:00"], ["2026-02-30", "10:00"], ["2026-03-03", "24:00"], ["2026-03-03", "10:60"], [20260303, "10:00"], ["2026-03-03", null]]) {
    assert.deepEqual(checkBooking(date, time, regular, options), { ok: false, code: "INVALID_FORMAT" }, `${date} ${time}`);
  }
  assert.deepEqual(checkBooking("2026-03-02", "18:00", regular, options), { ok: false, code: "TOO_SOON" });
  assert.deepEqual(checkBooking("2026-03-01", "12:00", regular, options), { ok: false, code: "TOO_SOON" });
  assert.deepEqual(checkBooking("2026-03-08", "12:00", regular, options), { ok: false, code: "CLOSED_DAY" });
  assert.deepEqual(checkBooking("2026-03-09", "12:00", regular, options), { ok: false, code: "CLOSED_DAY" });
  assert.deepEqual(checkBooking("2026-03-03", "13:30", regular, options), { ok: false, code: "OUTSIDE_HOURS" });
  assert.deepEqual(checkBooking("2026-03-03", "15:59", regular, options), { ok: false, code: "OUTSIDE_HOURS" });
  assert.deepEqual(checkBooking("2026-03-03", "09:29", regular, options), { ok: false, code: "OUTSIDE_HOURS" });
  assert.deepEqual(checkBooking("2026-03-03", "19:30", regular, options), { ok: false, code: "OUTSIDE_HOURS" });
  assert.deepEqual(checkBooking("2026-03-09", "12:00", quiet, options), { ok: false, code: "CLOSED_DAY" });
  // With no lead days a booking may be today, but only at a time still to come.
  const sameDay = { timeZone: MADRID, leadDays: 0, now: at("2026-03-03T10:00:00Z") };
  assert.deepEqual(checkBooking("2026-03-03", "10:30", regular, sameDay), { ok: false, code: "TOO_SOON" });
  assert.deepEqual(checkBooking("2026-03-03", "11:00", regular, sameDay), { ok: false, code: "TOO_SOON" });
  assert.deepEqual(checkBooking("2026-03-03", "11:30", regular, sameDay), { ok: true });
});

test("the source's own booking rules give the same answers on Example Studio's weeks (run by a copy of the source)", () => {
  assert.deepEqual({ regular: closedDays(regular), quiet: closedDays(quiet) }, source.closedDays);
  for (const item of source.days) {
    const now = at(item.now);
    assert.equal(today(MADRID, now), item.today, item.now);
    assert.equal(earliestBookableDate(MADRID, 1, now), item.earliest, item.now);
    assert.equal(firstBookableDate(regular, MADRID, 1, now), item.firstRegular, item.now);
    assert.equal(firstBookableDate(quiet, MADRID, 1, now), item.firstQuiet, item.now);
  }
  for (const item of source.checks) {
    const hours = item.schedule === "regular" ? regular : quiet;
    assert.deepEqual(checkBooking(item.date, item.time, hours, { timeZone: MADRID, leadDays: 1, now: at(item.now) }), item.result, `${item.schedule} ${item.date} ${item.time}`);
  }
  for (const item of source.weekdays) assert.equal(dayOfWeek(item.date), item.day, item.date);
  for (const item of source.offsets) assert.equal(offsetOf(item.date, MADRID), item.offset, item.date);
  for (const item of source.instants) assert.equal(zonedInstant(item.date, item.time, MADRID).toISOString(), item.instant, `${item.date} ${item.time}`);
});

test("zonedInstant reads Madrid wall-clock times across both daylight saving changes", () => {
  const iso = (date: string, time: string, zone = MADRID) => zonedInstant(date, time, zone).toISOString();
  assert.equal(iso("2026-01-15", "10:00"), "2026-01-15T09:00:00.000Z");
  assert.equal(iso("2026-07-15", "10:00"), "2026-07-15T08:00:00.000Z");
  // Spring forward on 29 March 2026: 02:00 to 02:59 does not exist and reads as an hour later.
  assert.equal(iso("2026-03-29", "01:59"), "2026-03-29T00:59:00.000Z");
  assert.equal(iso("2026-03-29", "02:30"), "2026-03-29T01:30:00.000Z");
  assert.equal(wallTime(zonedInstant("2026-03-29", "02:30", MADRID), MADRID), "03:30");
  assert.equal(iso("2026-03-29", "03:00"), "2026-03-29T01:00:00.000Z");
  assert.equal(iso("2026-03-29", "10:00"), "2026-03-29T08:00:00.000Z");
  // Fall back on 25 October 2026: 02:00 to 02:59 happens twice and reads as the first time.
  assert.equal(iso("2026-10-25", "01:59"), "2026-10-24T23:59:00.000Z");
  assert.equal(iso("2026-10-25", "02:30"), "2026-10-25T00:30:00.000Z");
  assert.equal(iso("2026-10-25", "03:00"), "2026-10-25T02:00:00.000Z");
  assert.equal(iso("2026-10-25", "10:00"), "2026-10-25T09:00:00.000Z");
  assert.equal(iso("2026-03-02", "24:00"), "2026-03-02T23:00:00.000Z");
  assert.throws(() => zonedInstant("2026-02-29", "10:00", MADRID), RangeError);
  assert.throws(() => zonedInstant("2026-03-02", "10:5", MADRID), RangeError);
  assert.throws(() => zonedInstant("2026-03-02", "24:30", MADRID), RangeError);
  assert.throws(() => zonedInstant("2026-03-02", "10:00", "Mars/Olympus"), RangeError);
});

test("zonedInstant across daylight saving changes south of the equator", () => {
  const iso = (date: string, time: string, zone: string) => zonedInstant(date, time, zone).toISOString();
  // Sydney springs forward on 4 October 2026 (02:00 to 03:00) and falls back on 5 April 2026 (03:00 to 02:00).
  assert.equal(iso("2026-10-04", "01:30", SYDNEY), "2026-10-03T15:30:00.000Z");
  assert.equal(iso("2026-10-04", "02:30", SYDNEY), "2026-10-03T16:30:00.000Z");
  assert.equal(wallTime(zonedInstant("2026-10-04", "02:30", SYDNEY), SYDNEY), "03:30");
  assert.equal(iso("2026-10-04", "10:00", SYDNEY), "2026-10-03T23:00:00.000Z");
  assert.equal(iso("2026-04-05", "02:30", SYDNEY), "2026-04-04T15:30:00.000Z");
  assert.equal(iso("2026-04-05", "03:00", SYDNEY), "2026-04-04T17:00:00.000Z");
  assert.equal(iso("2026-04-05", "10:00", SYDNEY), "2026-04-05T00:00:00.000Z");
  // Santiago changes at midnight: on 6 September 2026 the day starts at 01:00.
  assert.equal(iso("2026-09-06", "00:00", "America/Santiago"), "2026-09-06T04:00:00.000Z");
  assert.equal(wallTime(zonedInstant("2026-09-06", "00:00", "America/Santiago"), "America/Santiago"), "01:00");
  assert.equal(iso("2026-04-04", "23:30", "America/Santiago"), "2026-04-05T02:30:00.000Z");
  assert.equal(iso("2026-06-15", "10:00", "America/Sao_Paulo"), "2026-06-15T13:00:00.000Z");
});

test("offsetOf gives the zone's offset in the source's form, for any offset", () => {
  assert.equal(offsetOf("2026-01-15", MADRID), "+01:00");
  assert.equal(offsetOf("2026-07-15", MADRID), "+02:00");
  assert.equal(offsetOf("2026-03-29", MADRID), "+02:00");
  assert.equal(offsetOf("2026-03-29", MADRID, "01:00"), "+01:00");
  assert.equal(offsetOf("2026-10-25", MADRID), "+01:00");
  assert.equal(offsetOf("2026-10-25", MADRID, "01:30"), "+02:00");
  assert.equal(offsetOf("2026-10-04", SYDNEY), "+11:00");
  assert.equal(offsetOf("2026-04-05", SYDNEY), "+10:00");
  assert.equal(offsetOf("2026-01-15", "Asia/Kolkata"), "+05:30");
  assert.equal(offsetOf("2026-01-15", "Asia/Kathmandu"), "+05:45");
  assert.equal(offsetOf("2026-01-15", "Europe/London"), "+00:00");
  assert.equal(offsetOf("2026-01-15", "America/Sao_Paulo"), "-03:00");
  assert.equal(offsetOf("2026-01-15", "America/St_Johns"), "-03:30");
  assert.equal(offsetOf("2026-01-15", "UTC"), "+00:00");
});

test("wallTime shows an instant on the zone's clock", () => {
  assert.equal(wallTime(new Date("2026-03-29T00:59:00Z"), MADRID), "01:59");
  assert.equal(wallTime(new Date("2026-03-29T01:00:00Z"), MADRID), "03:00");
  assert.equal(wallTime(new Date("2026-10-25T00:30:00Z"), MADRID), "02:30");
  assert.equal(wallTime(new Date("2026-10-25T01:30:00Z"), MADRID), "02:30");
  assert.equal(wallTime(new Date("2026-03-02T23:00:00Z"), MADRID), "00:00");
  assert.equal(wallTime(new Date("2026-10-03T16:00:00Z"), SYDNEY), "03:00");
});

test("openingHoursSpecification gives the schema.org texts of both weeks", () => {
  assert.deepEqual(openingHoursSpecification(regular), schemaOrg.regular);
  assert.deepEqual(openingHoursSpecification(quiet), schemaOrg.quiet);
  const every = Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((day) => [String(day), [{ open: "09:00", close: "17:00" }]]));
  assert.deepEqual(openingHoursSpecification(every), ["Mo-Su 09:00-17:00"]);
  assert.deepEqual(openingHoursSpecification({ "6": [{ open: "10:00", close: "14:00" }], "0": [{ open: "10:00", close: "14:00" }], "2": [{ open: "00:00", close: "24:00" }] }),
    ["Tu 00:00-24:00", "Sa-Su 10:00-14:00"]);
  assert.deepEqual(openingHoursSpecification({}), []);
});

test("describeHours writes the week in words for each language", () => {
  const quietSchedule = scheduleFor(calendar, "quiet");
  assert.equal(describeHours(scheduleFor(calendar, "regular"), { language: "en" }), "Tue\u2013Fri: 09:30\u201313:30, 16:00\u201319:30 | Sat: 09:00\u201314:00");
  assert.equal(describeHours(quietSchedule, { language: "en", byAppointment: "by appointment" }),
    "Mon: by appointment | Tue, Thu: 11:00\u201319:00 | Wed, Fri: 08:30\u201316:30 | Sat: 09:00\u201313:00");
  // Closed days that are not in a row share one entry, at the first of them.
  assert.equal(describeHours(scheduleFor(calendar, "regular"), { language: "es", closed: "cerrado" }),
    "Lun, Dom: cerrado | Mar\u2013Vie: 09:30\u201313:30, 16:00\u201319:30 | S\u00e1b: 09:00\u201314:00");
  assert.equal(describeHours(quietSchedule, { language: "es", byAppointment: "con cita previa" }),
    "Lun: con cita previa | Mar, Jue: 11:00\u201319:00 | Mi\u00e9, Vie: 08:30\u201316:30 | S\u00e1b: 09:00\u201313:00");
  // Without a by-appointment text the day counts as closed.
  assert.equal(describeHours(quietSchedule, { language: "en", closed: "closed" }),
    "Mon, Sun: closed | Tue, Thu: 11:00\u201319:00 | Wed, Fri: 08:30\u201316:30 | Sat: 09:00\u201313:00");
  const weekend = { id: "weekend", hours: { "6": [{ open: "10:00", close: "14:00" }], "0": [{ open: "10:00", close: "14:00" }] } };
  assert.equal(describeHours(weekend, { language: "en", closed: "closed" }), "Mon\u2013Fri: closed | Sat, Sun: 10:00\u201314:00");
  assert.equal(describeHours(weekend, { language: "fr-CA", closed: "ferm\u00e9" }), "Lun.\u2013Ven.\u00a0: ferm\u00e9 | Sam., Dim.\u00a0: 10:00\u201314:00");
  assert.throws(() => describeHours(weekend, { language: "not a language" }), RangeError);
});

test("createActiveSchedule keeps the choice in the settings collection like the source", async () => {
  let clock = Date.parse("2026-05-04T08:00:00Z");
  const now = () => new Date(clock);
  const store = createStore({ now });
  const active = createActiveSchedule({ records: store, calendar, now });
  assert.deepEqual(await active.get(), { schedule: scheduleFor(calendar, "regular"), updatedAt: null });
  assert.deepEqual(await active.set("winter"), { ok: false, code: "UNKNOWN_SCHEDULE" });
  assert.deepEqual(await active.set(42), { ok: false, code: "UNKNOWN_SCHEDULE" });
  clock += 60_000;
  const set = await active.set("quiet");
  assert.deepEqual(set, { ok: true, id: "quiet", updatedAt: new Date("2026-05-04T08:01:00Z") });
  const doc = await store.collection(SETTINGS_COLLECTION).findOne({ _id: ACTIVE_SCHEDULE_ID });
  assert.deepEqual(doc, { _id: "activeSchedule", value: "quiet", updatedAt: new Date("2026-05-04T08:01:00Z") });
  // Another server process with the same store sees the same schedule.
  const other = createActiveSchedule({ records: store, calendar, now });
  const got = await other.get();
  assert.equal(got.schedule.id, "quiet");
  assert.deepEqual(got.updatedAt, new Date("2026-05-04T08:01:00Z"));
  // A schedule the calendar no longer has falls back to the default.
  await store.collection(SETTINGS_COLLECTION).updateOne({ _id: ACTIVE_SCHEDULE_ID }, { $set: { value: "retired" } });
  assert.deepEqual(await other.get(), { schedule: scheduleFor(calendar, "regular"), updatedAt: null });
});

test("createActiveSchedule falls back to the default when the store cannot be read, and works without a store", async () => {
  const errors: unknown[] = [];
  const failing = { collection: () => ({ findOne: async () => { throw new Error("store down"); }, updateOne: async () => { throw new Error("store down"); } }) };
  const active = createActiveSchedule({ records: failing, calendar, onError: (error) => errors.push(error) });
  assert.deepEqual(await active.get(), { schedule: scheduleFor(calendar, "regular"), updatedAt: null });
  assert.equal(errors.length, 1);
  await assert.rejects(active.set("quiet"), /store down/);
  const local = createActiveSchedule({ calendar, now: at("2026-05-04T08:00:00Z") });
  assert.equal((await local.get()).schedule.id, "regular");
  assert.deepEqual(await local.set("quiet"), { ok: true, id: "quiet", updatedAt: new Date("2026-05-04T08:00:00Z") });
  assert.deepEqual(await local.get(), { schedule: scheduleFor(calendar, "quiet"), updatedAt: new Date("2026-05-04T08:00:00Z") });
  assert.throws(() => createActiveSchedule({ calendar: { ...calendar, timeZone: "Nowhere/Town" } }), RangeError);
});

test("the active schedule survives a records export and import (migration.json end to end)", async () => {
  const now = at("2026-05-04T08:00:00Z");
  const first = createStore({ now });
  await createActiveSchedule({ records: first, calendar, now }).set("quiet");
  const exported = first.exportAll();
  const lines = exported.trim().split("\n").map((line) => JSON.parse(line));
  assert.deepEqual(lines, [{ collection: "settings", document: { _id: "activeSchedule", value: "quiet", updatedAt: { $date: "2026-05-04T08:00:00.000Z" } } }]);
  const second = createStore({ now });
  assert.deepEqual(second.importAll(exported), { collections: 1, records: 1 });
  const moved = await createActiveSchedule({ records: second, calendar, now }).get();
  assert.equal(moved.schedule.id, "quiet");
  assert.deepEqual(moved.updatedAt, new Date("2026-05-04T08:00:00Z"));
});

test("the example shows the summer week and checks a booking time", async () => {
  // Wednesday 1 July 2026, 10:00 in Madrid.
  const result = await studioHours(at("2026-07-01T08:00:00Z"));
  assert.deepEqual(result, {
    summary: "Mon\u2013Thu: 08:00\u201315:00 | Fri, Sat: closed | Sun: by appointment",
    openingHours: ["Mo-Th 08:00-15:00"],
    first: "2026-07-02",
    atNine: { ok: true },
    atFour: { ok: false, code: "OUTSIDE_HOURS" },
  });
});
