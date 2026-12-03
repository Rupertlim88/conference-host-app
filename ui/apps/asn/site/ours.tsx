"use client";
// Our version adds a gold box wherever the matching API's results will show.
import { useTranslations } from "next-intl";

import { useVersion } from "./frame";

/** The five places our version changes: each talk's related talks, the learning pathways, each day, each time block, each
 *  session. */
export type Change = "related" | "pathways" | "day" | "timeBlock" | "session";

export function GoldBox({ change }: { change: Change }) {
  const t = useTranslations("ours");
  const ours = useVersion() === "ours";
  if (!ours) return null;
  return (
    <aside aria-label={t(change)} className="my-4 rounded-md border-2 border-gold bg-white p-3">
      <p className="inline-block rounded bg-gold px-2 py-0.5 text-xs font-semibold text-white">{t(change)}</p>
      <p className="mt-2 text-sm text-muted">{t("waiting")}</p>
    </aside>
  );
}
