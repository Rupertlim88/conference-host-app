// In our improvements, My Schedule recommends up to two sessions around the demo's abstract for each time block.
import type { AroundAbstract, AroundPool, RelatedMatch, SessionSummary } from "@repo/host-contracts";
import { useTranslations } from "next-intl";

import { SessionCard } from "@/base/cards";
import { aroundAbstract } from "@/improvements/matches/matches";
import { MEETING_ZONE } from "@/shared/app";
import { When } from "@/shared/meeting-time";
import { serverApi } from "@/shared/server";
import { Badge } from "@/shared/ui/badge";
import type { Change } from "@/versions/change";

/** Above My Schedule's lists, the sessions recommended for each time block. */
export const timeBlockPicks: Change<"schedule.beforeList"> = {
  at: "schedule.beforeList",
  label: "timeSlotPicks",
  render: async () => {
    const around = await aroundAbstract();
    return <SchedulePicksView around={around} sessions={await sessionsFor(around)} />;
  },
};

/** A session recommended for a time block: the session of a talk the matching API lists in its pool for that block. */
export interface SlotPick {
  session: SessionSummary;
  /** The kind and reason of the listed talk's match. */
  kind: RelatedMatch["kind"];
  reason: string;
  /** When the listed talk starts. */
  talkAt: string | null;
}

/** One time block with its recommended sessions. */
export interface Slot {
  startsAt: string;
  picks: SlotPick[];
}

/** The meeting's date, on its own clock, of an instant. */
const meetingDate = (instant: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: MEETING_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(instant));

/** The sessions the picks can name: those a test set's layout places, or AMS's on each day a time-block pool falls on. */
async function sessionsFor(around: AroundAbstract): Promise<SessionSummary[]> {
  if (around.layout) return around.layout.map((laid) => laid.session);
  const dates = [...new Set((around.pools?.timeBlock ?? []).map((pool) => meetingDate(pool.id)))];
  const api = await serverApi();
  return (await Promise.all(dates.map((date) => api.days.sessions({ date })))).flat();
}

/** Each time block the backend has a pool for, earliest first, with the sessions of the talks its pool holds, in the
 *  API's order. A talk whose session does not start with the block is left out, and so is a block left with none. */
export function slotPicks(pools: AroundPool[], sessions: SessionSummary[]): Slot[] {
  const byId = new Map(sessions.map((session) => [session.id, session]));
  return pools
    .map((pool) => {
      const picks: SlotPick[] = [];
      for (const match of pool.matches) {
        const session = match.talk.sessionId ? byId.get(match.talk.sessionId) : undefined;
        if (!session?.startsAt || Date.parse(session.startsAt) !== Date.parse(pool.id)) continue;
        picks.push({ session, kind: match.kind, reason: match.reason, talkAt: match.talk.startsAt });
      }
      return { startsAt: pool.id, picks };
    })
    .filter((slot) => slot.picks.length > 0)
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
}

/** The recommended sessions, under each day and then each time block, earliest first; nothing when there are none;
 *  one line when the matching API cannot answer or the demo has no abstract. The change point draws the gold outline. */
export function SchedulePicksView({ around, sessions }: { around: AroundAbstract; sessions: SessionSummary[] }) {
  const t = useTranslations("improvements.timeSlotPicks");
  if (!around.abstract || !around.pools) return <p className="text-sm">{t(around.abstract ? "unavailable" : "noAbstract")}</p>;
  const slots = slotPicks(around.pools.timeBlock, sessions);
  if (slots.length === 0) return null;
  const days = new Map<string, Slot[]>();
  for (const slot of slots) {
    const date = meetingDate(slot.startsAt);
    days.set(date, [...(days.get(date) ?? []), slot]);
  }
  return (
    <>
      <p className="mb-2 text-xs">{t("pickedFor")}</p>
      {[...days.values()].map((daySlots) => (
        <div key={daySlots[0]!.startsAt} className="mb-3 last:mb-0">
          <h2 className="mb-1 font-semibold text-heading">
            <When start={daySlots[0]!.startsAt} mode="day" />
          </h2>
          {daySlots.map((slot) => (
            <div key={slot.startsAt} className="mb-3 last:mb-0">
              <h3 className="mb-1 text-sm font-semibold text-heading">
                <When start={slot.startsAt} mode="time" />
              </h3>
              <ul className="space-y-3">
                {slot.picks.map((pick, i) => (
                  <PickItem key={`${pick.session.id}-${i}`} pick={pick} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      ))}
    </>
  );
}

/** A recommended session: its card, then the kind of match, when its related talk is, and why. */
function PickItem({ pick }: { pick: SlotPick }) {
  const t = useTranslations();
  return (
    <li>
      <SessionCard session={pick.session} />
      <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        <Badge variant={pick.kind === "unexpected" ? "default" : "secondary"}>{pick.kind === "unexpected" ? t("related.unexpected") : t("related.core")}</Badge>
        {pick.talkAt && <span>{t.rich("improvements.timeSlotPicks.talkAt", { time: () => <When start={pick.talkAt} mode="time" /> })}</span>}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{pick.reason}</p>
    </li>
  );
}
