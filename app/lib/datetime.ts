export const SITE_TIME_ZONE = 'Europe/Bratislava';

function timeZoneOffsetMs(instant: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(instant));
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  const asUtc = Date.UTC(value('year'), value('month') - 1, value('day'), value('hour'), value('minute'), value('second'));
  return asUtc - Math.floor(instant / 1000) * 1000;
}

/** Formats a stored instant as an `<input type="datetime-local">` value in Slovak wall-clock time. */
export function formatLocalDateTime(iso: string | Date, timeZone: string = SITE_TIME_ZONE): string {
  const instant = new Date(iso).getTime();
  if (Number.isNaN(instant)) return '';
  const local = new Date(instant + timeZoneOffsetMs(instant, timeZone));
  return local.toISOString().slice(0, 16);
}

/**
 * Parses an `<input type="datetime-local">` value ("2026-06-07T12:34") as wall-clock time in
 * Slovakia, independent of the server's own time zone (production containers run in UTC).
 * Returns an ISO string, or undefined for empty/invalid input.
 */
export function parseLocalDateTime(raw: string, timeZone: string = SITE_TIME_ZONE): string | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(raw.trim());
  if (!match) return undefined;

  const [year, month, day, hour, minute, second = '0'] = match.slice(1).map((part) => part ?? '0');
  const wallClock = Date.UTC(+year, +month - 1, +day, +hour, +minute, +second);
  const check = new Date(wallClock);
  if (check.getUTCMonth() !== +month - 1 || check.getUTCDate() !== +day || +hour > 23 || +minute > 59) return undefined;

  // Two passes settle the offset correctly around DST switches.
  let instant = wallClock - timeZoneOffsetMs(wallClock, timeZone);
  instant = wallClock - timeZoneOffsetMs(instant, timeZone);
  return new Date(instant).toISOString();
}
