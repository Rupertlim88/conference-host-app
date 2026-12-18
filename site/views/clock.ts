// Times and dates are written as the meeting's clock reads them.

// The backend gives dates (2027-01-14) and times (15:00) already on the meeting's clock, so nothing here converts them
// again: a date's weekday is worked out in UTC, where the date names exactly that day.

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function parts(date: string) {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  return { year: y, month: MONTHS[m - 1]!, date: d, weekday: WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]! };
}

const clock = (t: string) => {
  const [h, m] = t.split(":").map(Number) as [number, number];
  return { hm: `${h % 12 || 12}:${String(m).padStart(2, "0")}`, half: h < 12 ? "AM" : "PM" };
};

/** 15:00 → 3:00 PM */
export function time(t: string): string {
  const { hm, half } = clock(t);
  return `${hm} ${half}`;
}

/** 15:00 and 16:30 → 3:00 – 4:30 PM; 08:30 and 13:00 → 8:30 AM – 1:00 PM. */
export function timeSpan(start: string | null, end: string | null): string {
  if (start === null) return "Time not set";
  if (end === null) return time(start);
  const a = clock(start);
  const b = clock(end);
  return a.half === b.half ? `${a.hm} – ${b.hm} ${b.half}` : `${a.hm} ${a.half} – ${b.hm} ${b.half}`;
}

/** 2027-01-14 → Thu 14 */
export function day(date: string): string {
  const p = parts(date);
  return `${p.weekday.slice(0, 3)} ${p.date}`;
}

/** 2027-01-14 → Thu over 14, as a day chip shows it. */
export function dayChip(date: string): { weekday: string; date: string } {
  const p = parts(date);
  return { weekday: p.weekday.slice(0, 3), date: String(p.date) };
}

/** 2027-01-14 → Thursday, January 14, 2027 */
export function dateLong(date: string): string {
  const p = parts(date);
  return `${p.weekday}, ${p.month} ${p.date}, ${p.year}`;
}

/** Sat 9 – Sun 10 Jan, or Thu 14 Jan for one day. */
export function days(first: string | null, last: string | null): string {
  if (first === null || last === null) return "Days not set";
  const a = parts(first);
  const b = parts(last);
  if (first === last) return `${day(first)} ${a.month.slice(0, 3)}`;
  const from = a.month === b.month ? day(first) : `${day(first)} ${a.month.slice(0, 3)}`;
  return `${from} – ${day(last)} ${b.month.slice(0, 3)}`;
}

const INSTANT = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Denver",
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

/** An exact instant, such as when the matches were saved, on the meeting's clock: Dec 18, 2026, 9:15 AM MST. */
export function instant(iso: string): string {
  return INSTANT.format(new Date(iso)).replace(/\u202f/g, " ");
}
