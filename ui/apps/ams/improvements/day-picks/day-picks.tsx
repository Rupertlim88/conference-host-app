// In our improvements, each day of the Meeting Calendar starts with the attendee's best talks that day.
import type { AroundAbstract, AroundMatch, AroundPools, LaidOutSession, SessionSummary } from "@repo/host-contracts";
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";

import { DayList } from "@/base/calendar";
import { aroundAbstract } from "@/improvements/matches/matches";
import { MEETING_ZONE } from "@/shared/app";
import { When } from "@/shared/meeting-time";
import { Badge } from "@/shared/ui/badge";
import type { Change } from "@/versions/change";
import { GoldOutline } from "@/versions/gold";

/** In place of the Meeting Calendar's day, the day's best talks for the abstract, then the day's sessions. */
export const dayPicks: Change<"calendar.day"> = {
  at: "calendar.day",
  label: "dayPicks",
  outlinesItself: true,
  render: async ({ date, sessions }, label) => <CalendarDayPicks date={date} sessions={sessions} around={await aroundAbstract()} label={label} />,
};

/** The sessions a test set's layout places on a day, at their start there. */
function laidOutOn(date: string, layout: LaidOutSession[]): SessionSummary[] {
  const dayOf = new Intl.DateTimeFormat("en-CA", { timeZone: MEETING_ZONE, year: "numeric", month: "2-digit", day: "2-digit" });
  return layout.map((laid) => laid.session).filter((s) => s.startsAt && dayOf.format(new Date(s.startsAt)) === date);
}

/** The Meeting Calendar's day: the day's box in its gold outline, drawn even when empty, then the day's sessions as AMS
 *  lists them, or, with a test set's layout, the sessions the layout places on the day, under one gold note. */
export function CalendarDayPicks({ date, sessions, around, label }: { date: string; sessions: SessionSummary[]; around: AroundAbstract; label: string }) {
  const changes = useTranslations("versions.change");
  return (
    <>
      <GoldOutline label={label}>
        <DayPicksView date={date} around={around} />
      </GoldOutline>
      {around.layout && <GoldOutline label={changes("laidOut")} />}
      <DayList sessions={around.layout ? laidOutOn(date, around.layout) : sessions} />
    </>
  );
}

/** The talks the backend's pool for this day holds, as many as a day shows, one from each session, the better score
 *  first; never padded. */
export function picksOn(date: string, pools: AroundPools): AroundMatch[] {
  return pools.day.find((pool) => pool.id === date)?.matches ?? [];
}

/** The day's best talks for the abstract, nothing on a day with none; one line when the matching API cannot answer or
 *  the demo has no abstract. The change point draws the gold outline around it. */
export function DayPicksView({ date, around }: { date: string; around: AroundAbstract }) {
  const t = useTranslations("improvements.dayPicks");
  const format = useFormatter();
  if (!around.abstract || !around.pools) return <p className="text-sm">{t(around.abstract ? "unavailable" : "noAbstract")}</p>;
  const picks = picksOn(date, around.pools);
  if (picks.length === 0) return null;
  return (
    <>
      <p className="mb-2 text-xs">{t("pickedFor", { day: format.dateTime(new Date(`${date}T12:00:00Z`), { weekday: "long", timeZone: "UTC" }) })}</p>
      <ul className="space-y-2">
        {picks.map((pick) => (
          <PickItem key={pick.talk.id} pick={pick} />
        ))}
      </ul>
    </>
  );
}

/** A talk picked for the day: when it starts, its number and title, the kind of match, its conference, and why. */
function PickItem({ pick }: { pick: AroundMatch }) {
  const t = useTranslations();
  const format = useFormatter();
  return (
    <li className="rounded-md border border-amber-200 bg-white px-3 py-2 text-sm">
      <p className="font-semibold text-heading">
        <When start={pick.talk.startsAt} mode="time" />
      </p>
      <Link href={`/talks/${pick.talk.id}`} className="mt-0.5 block text-primary hover:underline">
        {pick.talk.number && <span className="font-semibold">{pick.talk.number}</span>} {pick.talk.title}
      </Link>
      <p className="mt-1.5 text-xs">
        <Badge variant={pick.kind === "unexpected" ? "default" : "secondary"}>{pick.kind === "unexpected" ? t("related.unexpected") : t("related.core")}</Badge>
      </p>
      {pick.tracks.length > 0 && (
        <p className="mt-1 text-xs text-muted-foreground">{format.list(pick.tracks.map((track) => track.title), { type: "conjunction" })}</p>
      )}
      <p className="mt-1 text-xs">{t.rich("improvements.why", { reason: pick.reason, b: (words) => <b>{words}</b> })}</p>
    </li>
  );
}
