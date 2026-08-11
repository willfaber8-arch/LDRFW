import { DateTime } from "luxon";

export type TimezoneUser = {
  name: string;
  timezone: string;
  awakeStart: number; // local hour 0-23
  awakeEnd: number; // local hour 0-23 (exclusive)
};

export type OverlapSlot = {
  utc: string; // ISO timestamp for this hour, UTC
  hourA: string; // formatted local hour label for user A, e.g. "9 AM"
  hourB: string;
  awakeA: boolean;
  awakeB: boolean;
  overlap: boolean;
};

/** Handles awake windows that cross midnight (e.g. 14 -> 2). */
export function isAwakeAtHour(localHour: number, awakeStart: number, awakeEnd: number): boolean {
  if (awakeStart === awakeEnd) return true; // "always awake" edge case
  if (awakeStart < awakeEnd) {
    return localHour >= awakeStart && localHour < awakeEnd;
  }
  return localHour >= awakeStart || localHour < awakeEnd;
}

/**
 * Builds a rolling 24-hour timeline (starting at the current top of the hour,
 * in UTC) showing, for every hour, whether each person is likely awake and
 * whether that hour is a good overlap window for a call.
 */
export function buildOverlapTimeline(
  userA: TimezoneUser,
  userB: TimezoneUser,
  reference: DateTime = DateTime.utc()
): OverlapSlot[] {
  const start = reference.startOf("hour");
  const slots: OverlapSlot[] = [];

  for (let i = 0; i < 24; i++) {
    const utcHour = start.plus({ hours: i });
    const localA = utcHour.setZone(userA.timezone);
    const localB = utcHour.setZone(userB.timezone);
    const awakeA = isAwakeAtHour(localA.hour, userA.awakeStart, userA.awakeEnd);
    const awakeB = isAwakeAtHour(localB.hour, userB.awakeStart, userB.awakeEnd);

    slots.push({
      utc: utcHour.toISO() ?? "",
      hourA: localA.toFormat("h a"),
      hourB: localB.toFormat("h a"),
      awakeA,
      awakeB,
      overlap: awakeA && awakeB,
    });
  }

  return slots;
}

export function formatNowInZone(timezone: string): string {
  return DateTime.now().setZone(timezone).toFormat("h:mm a");
}

export function formatDateInZone(timezone: string): string {
  return DateTime.now().setZone(timezone).toFormat("cccc, LLLL d");
}

/** Rough "is it a normal time to text someone" hour offset, for copy purposes. */
export function hourGapLabel(timezoneA: string, timezoneB: string): string {
  const now = DateTime.now();
  const offsetA = now.setZone(timezoneA).offset;
  const offsetB = now.setZone(timezoneB).offset;
  const diffHours = Math.round((offsetA - offsetB) / 60);
  if (diffHours === 0) return "You're in the same time zone right now";
  const ahead = diffHours > 0 ? "ahead" : "behind";
  return `${Math.abs(diffHours)}h ${ahead}`;
}

export const COMMON_TIMEZONES = [
  "Pacific/Honolulu",
  "America/Anchorage",
  "America/Los_Angeles",
  "America/Denver",
  "America/Chicago",
  "America/New_York",
  "America/Sao_Paulo",
  "Atlantic/Azores",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Athens",
  "Europe/Moscow",
  "Asia/Dubai",
  "Asia/Karachi",
  "Asia/Kolkata",
  "Asia/Dhaka",
  "Asia/Bangkok",
  "Asia/Singapore",
  "Asia/Shanghai",
  "Asia/Tokyo",
  "Asia/Seoul",
  "Australia/Perth",
  "Australia/Sydney",
  "Pacific/Auckland",
];
