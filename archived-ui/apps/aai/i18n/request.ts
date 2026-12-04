import { getRequestConfig } from "next-intl/server";

// English only, in the meeting's own time zone (Boston), with the 12-hour clock its programme uses.
export default getRequestConfig(async () => ({
  locale: "en",
  messages: (await import("../site/text/en.json")).default,
  timeZone: "America/New_York",
  formats: {
    dateTime: {
      time: { hour: "numeric", minute: "2-digit", hour12: true },
      day: { weekday: "long", day: "numeric", month: "long", year: "numeric" },
      short: { month: "long", day: "numeric", year: "numeric" },
    },
  },
}));
