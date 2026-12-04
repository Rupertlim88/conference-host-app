import { getRequestConfig } from "next-intl/server";

// English only, on the meeting's own clock (Boston).
export default getRequestConfig(async () => ({
  locale: "en",
  messages: (await import("../site/text/en.json")).default,
  timeZone: "America/New_York",
}));
