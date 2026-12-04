"use client";
// My Schedule keeps the sessions a visitor saves, by time block.
import Link from "next/link";
import { useTranslations } from "next-intl";

import { useKept } from "./keep";
import { OurBox } from "./ours";

/** A day of time blocks, with every date and time already written out on the server. */
export interface Day {
  day: string;
  label: string;
  blocks: { start: string; label: string; sessions: { id: string; title: string; room: string }[] }[];
}

function useSaved() {
  const [saved, keep] = useKept("saved", "");
  const ids = saved.split(",").filter(Boolean);
  const toggle = (id: string) => keep((ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]).join(","));
  return [new Set(ids), toggle] as const;
}

/** The star on a session's page: adds the session to My Schedule, or takes it off. */
export function SaveButton({ id }: { id: string }) {
  const t = useTranslations("mySchedule");
  const [saved, toggle] = useSaved();
  const isSaved = saved.has(id);
  return (
    <button
      type="button"
      onClick={() => toggle(id)}
      className={`rounded-full border-2 border-brand px-4 py-2 text-sm font-semibold ${isSaved ? "bg-brand text-white" : ""}`}
    >
      {isSaved ? `★ ${t("remove")}` : `☆ ${t("add")}`}
    </button>
  );
}

export function MySchedule({ days }: { days: Day[] }) {
  const t = useTranslations("mySchedule");
  const [saved] = useSaved();
  return (
    <div>
      <h2 className="text-3xl font-bold">{t("title")}</h2>
      <p className="mt-2">{t("intro", { count: saved.size })}</p>
      {days.map(({ day, label, blocks }) => (
        <section key={day} className="mt-8">
          <h3 className="text-xl font-bold">{label}</h3>
          {blocks.map((block) => {
            const mine = block.sessions.filter((s) => saved.has(s.id));
            return (
              <div key={block.start} className="mt-3 rounded-xl border border-brand/15 p-4">
                <p className="text-sm font-bold">{block.label}</p>
                {mine.length > 0 ? (
                  <ul>
                    {mine.map((s) => (
                      <li key={s.id}>
                        <Link href={`/session/${s.id}`} className="font-semibold underline">
                          {s.title}
                        </Link>{" "}
                        <span className="text-sm text-brand/75">{s.room}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm">
                    {t("nothing", { count: block.sessions.length })}{" "}
                    <Link href={`/schedule?day=${day}`} className="underline">
                      {t("browse")}
                    </Link>
                  </p>
                )}
                <OurBox change="block" />
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
