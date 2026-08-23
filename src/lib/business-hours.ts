import type { BusinessHours } from "@/types/database";

const WEEKDAY_ORDER = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * Weekday index (0 = Sunday) and "HH:MM" clock time in Europe/London,
 * independent of the visitor's own timezone/locale — mirrors how the
 * `is_within_business_hours` Postgres function evaluates the same instant.
 */
function getLondonParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "";
  // Some Intl implementations render midnight as "24" rather than "00" when
  // hour12 is false — normalize so string comparison against open/close
  // times still works at exactly midnight.
  const hourRaw = parts.find((p) => p.type === "hour")?.value ?? "00";
  const hour = hourRaw === "24" ? "00" : hourRaw;
  const minute = parts.find((p) => p.type === "minute")?.value ?? "00";

  return {
    dayOfWeek: WEEKDAY_ORDER.indexOf(weekday),
    time: `${hour}:${minute}`,
  };
}

/**
 * True when `now` falls inside the staffed hours for that day, per the
 * `business_hours` table. Pure function of its inputs — no hardcoded hours —
 * so it stays in sync with whatever staff have set from /admin/settings.
 */
export function isOpenNow(hours: BusinessHours[], now: Date = new Date()): boolean {
  const { dayOfWeek, time } = getLondonParts(now);
  const today = hours.find((h) => h.day_of_week === dayOfWeek);

  if (!today || today.is_closed || !today.open_time || !today.close_time) {
    return false;
  }

  // open_time/close_time come back as "HH:MM:SS"; zero-padded 24h strings
  // compare correctly with plain string comparison.
  const openTime = today.open_time.slice(0, 5);
  const closeTime = today.close_time.slice(0, 5);

  return time >= openTime && time < closeTime;
}
