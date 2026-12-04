import { getRequestConfig } from "next-intl/server";

// English only, in the conference time zone (Barcelona).
export default getRequestConfig(async () => ({
  locale: "en",
  messages: (await import("../site/text/en.json")).default,
  timeZone: "Europe/Madrid",
}));
