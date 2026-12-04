"use client";

// Our version adds five gold boxes where the matching API's results will show.

import { useTranslations } from "next-intl";

import { useOurVersion } from "./frame";

type Change = "related" | "perType" | "perDay" | "perTimeBlock" | "perSession";

/** One gold outline with a label on its top edge saying what changed; shown only in our version. */
function GoldBox({ change }: { change: Change }) {
  const t = useTranslations("ours");
  if (!useOurVersion()) return null;
  return (
    <section aria-label={t(change)} className="mt-5 mb-4 rounded-lg border-2 border-gold bg-white px-4 pb-3">
      <span className="relative -top-3 -mb-1 inline-block rounded bg-gold px-2 py-0.5 text-xs font-semibold text-gold-ink">
        {t(change)}
      </span>
      <p className="text-sm text-muted">{t("waiting")}</p>
    </section>
  );
}

/** On a presentation's page: the presentations related to it. */
export const RelatedContent = () => <GoldBox change="related" />;
/** On the tracks: which tracks to visit, ranked for the attendee's abstract. */
export const TypesForYou = () => <GoldBox change="perType" />;
/** On each day of the schedule: the best presentations for the attendee that day. */
export const DayPicks = () => <GoldBox change="perDay" />;
/** On My Agenda: up to two recommended sessions for each time block. */
export const TimeBlockPicks = () => <GoldBox change="perTimeBlock" />;
/** On a session page: the presentation to come for. */
export const SessionPick = () => <GoldBox change="perSession" />;
