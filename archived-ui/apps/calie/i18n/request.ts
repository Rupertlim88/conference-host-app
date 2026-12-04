import { getRequestConfig } from "next-intl/server";

// English only, in the conference's own time zone.
export default getRequestConfig(async () => ({
  locale: "en",
  messages: (await import("../site/text/en.json")).default,
  timeZone: "America/Los_Angeles",
}));
