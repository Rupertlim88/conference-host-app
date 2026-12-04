"use client";
// Our version adds five gold boxes where the matching API's results will show.
import { useTranslations } from "next-intl";

import { useOurs } from "./frame";

/** The five places the matching API's results will show: around the talk on the screen, and, for the attendee's own
 *  abstract, per session type, per day, per time block and per session. */
export type Change = "related" | "tracks" | "day" | "timeBlock" | "session";

export function Ours({ change }: { change: Change }) {
  const t = useTranslations("ours");
  const ours = useOurs();
  if (!ours) return null;
  return (
    <section className="my-4 rounded border-2 border-gold bg-gold-soft px-4 py-3">
      <p className="text-xs font-bold uppercase tracking-wide text-gold">{t(change)}</p>
      <p className="mt-1 text-sm text-neutral-700">{t("waiting")}</p>
    </section>
  );
}
