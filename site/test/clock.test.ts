import { describe, expect, test } from "vitest";

import { dateLong, day, dayChip, days, instant, time, timeSpan } from "@/views/clock";

describe("times and dates on the meeting's clock", () => {
  test("a time is written as 3:00 PM", () => {
    expect(time("15:00")).toBe("3:00 PM");
    expect(time("08:30")).toBe("8:30 AM");
    expect(time("00:05")).toBe("12:05 AM");
    expect(time("12:00")).toBe("12:00 PM");
  });

  test("a span of times shares its AM or PM when both halves have it", () => {
    expect(timeSpan("15:00", "16:30")).toBe("3:00 – 4:30 PM");
    expect(timeSpan("08:30", "13:00")).toBe("8:30 AM – 1:00 PM");
    expect(timeSpan("08:30", null)).toBe("8:30 AM");
    expect(timeSpan(null, null)).toBe("Time not set");
  });

  test("a day is written as Thu 14, and a date in full", () => {
    expect(day("2027-01-14")).toBe("Thu 14");
    expect(dayChip("2027-01-14")).toEqual({ weekday: "Thu", date: "14" });
    expect(dateLong("2027-01-14")).toBe("Thursday, January 14, 2027");
    expect(dateLong("2027-01-05")).toBe("Tuesday, January 5, 2027");
  });

  test("a span of days is written as Sat 9 – Sun 10 Jan, and one day alone", () => {
    expect(days("2027-01-09", "2027-01-10")).toBe("Sat 9 – Sun 10 Jan");
    expect(days("2027-01-14", "2027-01-14")).toBe("Thu 14 Jan");
    expect(days("2027-01-30", "2027-02-01")).toBe("Sat 30 Jan – Mon 1 Feb");
    expect(days(null, null)).toBe("Days not set");
  });
});

describe("an instant, such as when the matches were saved", () => {
  test("is written on the meeting's clock, with its zone", () => {
    expect(instant("2026-12-18T16:15:00.000Z")).toBe("Dec 18, 2026, 9:15 AM MST");
    expect(instant("2027-07-01T16:00:00.000Z")).toBe("Jul 1, 2027, 10:00 AM MDT");
  });
});
