import { getRequestConfig } from "next-intl/server";

// English only.
export default getRequestConfig(async () => ({
  locale: "en",
  messages: (await import("../site/text/en.json")).default,
  timeZone: "America/Los_Angeles",
}));
