import { prisma } from "./prisma";

/**
 * Returns an array of ISO-string slot start times that are still bookable
 * for a given event type on a given calendar date (in the schedule's TZ).
 *
 * Algorithm:
 *   1. Load the default schedule for the event type's owner.
 *   2. Check for a DateOverride on the target date.
 *      - override with null/null times = day is blocked entirely.
 *      - override with times = use those instead of the weekly rule.
 *      - no override = use the Availability row for the weekday.
 *   3. Walk from startTime to endTime in `duration + buffer` increments.
 *   4. Drop slots that overlap any CONFIRMED booking.
 *   5. Drop slots that are in the past.
 */
export async function computeSlots(eventTypeId: string, dateISO: string) {
  const eventType = await prisma.eventType.findUnique({
    where: { id: eventTypeId },
    include: {
      user: {
        include: {
          schedules: {
            where: { isDefault: true },
            include: { availability: true, dateOverrides: true },
          },
        },
      },
    },
  });

  if (!eventType || !eventType.active) return [];
  const schedule = eventType.user.schedules[0];
  if (!schedule) return [];

  // Parse the target date as a plain calendar date (YYYY-MM-DD) in the schedule's TZ.
  // We treat the date string as the "wall clock" day; start/end times are
  // interpreted in the schedule's timezone via Intl offset conversion below.
  const [yr, mo, da] = dateISO.split("-").map(Number);
  if (!yr || !mo || !da) return [];

  const dayOfWeek = dayOfWeekInTZ(yr, mo, da, schedule.timezone);

  // Date overrides win over weekly rules.
  const override = schedule.dateOverrides.find((ov) => {
    const o = new Date(ov.date);
    return o.getUTCFullYear() === yr && o.getUTCMonth() + 1 === mo && o.getUTCDate() === da;
  });

  let windows: { start: string; end: string }[] = [];
  if (override) {
    if (override.startTime && override.endTime) {
      windows = [{ start: override.startTime, end: override.endTime }];
    } // else: day fully blocked
  } else {
    windows = schedule.availability
      .filter((a) => a.dayOfWeek === dayOfWeek)
      .map((a) => ({ start: a.startTime, end: a.endTime }));
  }

  if (windows.length === 0) return [];

  const step = eventType.duration + eventType.bufferTime;

  // Existing confirmed bookings for this event type that overlap the day.
  const dayStartUTC = zonedToUTC(yr, mo, da, 0, 0, schedule.timezone);
  const dayEndUTC = new Date(dayStartUTC.getTime() + 24 * 60 * 60 * 1000);

  const bookings = await prisma.booking.findMany({
    where: {
      eventTypeId,
      status: "CONFIRMED",
      startTime: { lt: dayEndUTC },
      endTime: { gt: dayStartUTC },
    },
  });

  const now = Date.now();
  const slots: string[] = [];

  for (const win of windows) {
    const [sh, sm] = win.start.split(":").map(Number);
    const [eh, em] = win.end.split(":").map(Number);

    let cursor = zonedToUTC(yr, mo, da, sh, sm, schedule.timezone);
    const winEnd = zonedToUTC(yr, mo, da, eh, em, schedule.timezone);

    while (cursor.getTime() + eventType.duration * 60 * 1000 <= winEnd.getTime()) {
      const slotStart = cursor;
      const slotEnd = new Date(cursor.getTime() + eventType.duration * 60 * 1000);

      const overlaps = bookings.some(
        (b) => b.startTime < slotEnd && b.endTime > slotStart,
      );
      const inPast = slotStart.getTime() < now;

      if (!overlaps && !inPast) slots.push(slotStart.toISOString());

      cursor = new Date(cursor.getTime() + step * 60 * 1000);
    }
  }

  return slots;
}

// ----- timezone helpers -------------------------------------------------

/**
 * Given a wall-clock (year, month, day, hour, minute) in `tz`, return the
 * corresponding UTC Date. We iterate because JS has no native zoned-date
 * constructor; two passes converge for any real-world IANA zone.
 */
export function zonedToUTC(
  y: number,
  m: number,
  d: number,
  h: number,
  min: number,
  tz: string,
): Date {
  const utcGuess = Date.UTC(y, m - 1, d, h, min);
  const offset1 = tzOffsetMinutes(new Date(utcGuess), tz);
  const utc1 = utcGuess - offset1 * 60 * 1000;
  const offset2 = tzOffsetMinutes(new Date(utc1), tz);
  return new Date(utcGuess - offset2 * 60 * 1000);
}

/** Returns the offset in minutes for tz at the given instant (east of UTC positive). */
function tzOffsetMinutes(at: Date, tz: string): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const parts = dtf.formatToParts(at);
  const map: Record<string, string> = {};
  for (const p of parts) if (p.type !== "literal") map[p.type] = p.value;
  const asUTC = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    Number(map.hour) === 24 ? 0 : Number(map.hour),
    Number(map.minute),
    Number(map.second),
  );
  return (asUTC - at.getTime()) / 60000;
}

function dayOfWeekInTZ(y: number, m: number, d: number, tz: string): number {
  const utc = zonedToUTC(y, m, d, 12, 0, tz); // noon avoids DST edges
  const dtf = new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short" });
  const name = dtf.format(utc);
  const map: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return map[name] ?? 0;
}
