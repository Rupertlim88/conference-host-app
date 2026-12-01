// Session types, sections and registration types each list their groups, and each group lists its sessions.
import { useTranslations } from "next-intl";
import Link from "next/link";

import { GoldBox } from "./ours";
import { groupOf, groupsOf, sessionsInGroup, type Grouping } from "./programme";
import { SessionRow } from "./schedule";

const HREF: Record<Grouping, string> = { types: "/types", sections: "/sections", registration: "/registration" };

/** The list of groups in one grouping, each with its number of sessions. */
export function GroupList({ grouping }: { grouping: Grouping }) {
  const t = useTranslations("groups");
  return (
    <div>
      <h1 className="text-2xl font-semibold">{t(`${grouping}.title`)}</h1>
      <p className="mt-2 text-muted">{t(`${grouping}.intro`)}</p>
      {grouping === "sections" && <GoldBox kind="sections" />}
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {groupsOf(grouping).map((g) => (
          <li key={g.id} className="flex items-baseline justify-between gap-3 py-2.5">
            <Link href={`${HREF[grouping]}/${g.id}`} className="font-semibold">
              {g.name}
            </Link>
            <span className="shrink-0 text-sm text-muted">{t("count", { count: sessionsInGroup(grouping, g.id).length })}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** One group's sessions, in order of time. */
export function GroupPage({ grouping, id }: { grouping: Grouping; id: string }) {
  const t = useTranslations("groups");
  const list = sessionsInGroup(grouping, id);
  return (
    <div>
      <Link href={HREF[grouping]} className="text-sm">
        {t(`${grouping}.title`)}
      </Link>
      <h1 className="mt-1 text-2xl font-semibold">{groupOf(grouping, id)?.name}</h1>
      <p className="mt-1 text-sm text-muted">{t("count", { count: list.length })}</p>
      {list.length === 0 && <p className="mt-4 rounded bg-wash p-3">{t("empty")}</p>}
      <ul className="mt-3">
        {list.map((s) => (
          <SessionRow key={s.id} session={s} showDay />
        ))}
      </ul>
    </div>
  );
}
