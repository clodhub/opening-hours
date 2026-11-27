import { scheduleFor, validateCalendar, type BookingCalendar, type Schedule } from "../web/index.ts";

/** The collection and document that hold the schedule in force. */
export const SETTINGS_COLLECTION = "settings";
export const ACTIVE_SCHEDULE_ID = "activeSchedule";

type SettingsDocument = { _id: string; value?: unknown; updatedAt?: unknown };
type SettingsCollection = {
  findOne(filter: Record<string, unknown>): Promise<SettingsDocument | null>;
  updateOne(filter: Record<string, unknown>, update: Record<string, unknown>, options: { upsert: boolean }): Promise<unknown>;
};

/** The part of a records store (the records class) this component uses. */
export type ActiveScheduleRecords = { collection(name: string): SettingsCollection };

export type ActiveScheduleDeps = {
  records?: ActiveScheduleRecords;
  calendar: BookingCalendar;
  now?: () => Date;
  onError?: (error: unknown) => void;
};

export type ActiveSchedule = {
  get(): Promise<{ schedule: Schedule; updatedAt: Date | null }>;
  set(id: unknown): Promise<{ ok: true; id: string; updatedAt: Date } | { ok: false; code: "UNKNOWN_SCHEDULE" }>;
};

/**
 * Which schedule of the calendar is in force. With a records store it is kept in the settings collection, so every
 * server process sees the same one; without one it is kept by this object. A missing, unknown or unreadable choice
 * gives the calendar's default schedule.
 */
export function createActiveSchedule(deps: ActiveScheduleDeps): ActiveSchedule {
  const problems = validateCalendar(deps.calendar);
  if (problems.length) throw new RangeError(`invalid booking calendar: ${problems.join("; ")}`);
  const { calendar, records } = deps;
  const now = deps.now ?? (() => new Date());
  const onError = deps.onError ?? ((error: unknown) => console.error("Failed to read the active schedule:", error));
  let held: { id: string; updatedAt: Date } | null = null;

  const known = (id: unknown): id is string => typeof id === "string" && calendar.schedules.some((schedule) => schedule.id === id);

  return {
    async get() {
      let chosen: { id: string; updatedAt: Date | null } | null = held;
      if (records) {
        chosen = null;
        try {
          const doc = await records.collection(SETTINGS_COLLECTION).findOne({ _id: ACTIVE_SCHEDULE_ID });
          if (doc && known(doc.value)) chosen = { id: doc.value, updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt : null };
        } catch (error) {
          onError(error);
        }
      }
      if (chosen && known(chosen.id)) return { schedule: scheduleFor(calendar, chosen.id), updatedAt: chosen.updatedAt };
      return { schedule: scheduleFor(calendar, null), updatedAt: null };
    },
    async set(id) {
      if (!known(id)) return { ok: false, code: "UNKNOWN_SCHEDULE" };
      const updatedAt = now();
      if (records) {
        await records.collection(SETTINGS_COLLECTION).updateOne({ _id: ACTIVE_SCHEDULE_ID }, { $set: { value: id, updatedAt } }, { upsert: true });
      } else {
        held = { id, updatedAt };
      }
      return { ok: true, id, updatedAt };
    },
  };
}
