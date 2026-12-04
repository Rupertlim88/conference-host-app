import { getRequestConfig } from "next-intl/server";

// English only, in the meeting's own time zone (Bordeaux), with the 24-hour clock its schedule uses.
export default getRequestConfig(async () => ({
  locale: "en",
  messages: (await import("../site/text/en.json")).default,
  timeZone: "Europe/Paris",
  formats: {
    dateTime: {
      time: { hour: "2-digit", minute: "2-digit", hourCycle: "h23" },
      day: { weekday: "long", day: "numeric", month: "long" },
      short: { weekday: "short", day: "numeric", month: "short" },
    },
  },
}));
