import { getRequestConfig } from "next-intl/server";

// English only, with times shown in the meeting's own time zone, Chicago.
export default getRequestConfig(async () => ({
  locale: "en",
  messages: (await import("../site/text/en.json")).default,
  timeZone: "America/Chicago",
}));
