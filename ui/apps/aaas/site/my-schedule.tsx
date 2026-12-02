"use client";

// My Schedule keeps the sessions a visitor stars, in this browser only, and our version adds picks for each time block.
import { Star } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";
import { useSyncExternalStore } from "react";

import { GoldBox, useOurVersion } from "./ours";

const KEY = "aaas-demo-my-schedule";
const CHANGED = "aaas-demo-my-schedule-changed";
const CLOCK = { hour: "numeric", minute: "2-digit" } as const;

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}
function read() {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

/** The ids of the starred sessions, and a way to star or unstar one. */
function useStarred(): [string[], (id: string) => void] {
  const saved = useSyncExternalStore(subscribe, read, () => "");
  const ids = saved.split(",").filter(Boolean);
  const toggle = (id: string) => {
    const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
    try {
      localStorage.setItem(KEY, next.join(","));
    } catch {
      // Storage blocked: nothing can be kept.
    }
    window.dispatchEvent(new Event(CHANGED));
  };
  return [ids, toggle];
}

/** The star on every session: adds it to My Schedule, or takes it off. */
export function MyScheduleStar({ sessionId }: { sessionId: string }) {
  const t = useTranslations("mySchedule");
  const [ids, toggle] = useStarred();
  const starred = ids.includes(sessionId);
  return (
    <button
      type="button"
      aria-pressed={starred}
      onClick={() => toggle(sessionId)}
      className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-link"
    >
      <Star className={`size-3.5 ${starred ? "fill-gold text-gold" : ""}`} aria-hidden="true" />
      {starred ? t("remove") : t("add")}
    </button>
  );
}

export interface ScheduleSession {
  id: string;
  title: string;
  day: string;
  start: string;
  end: string;
  room: string;
  type: string;
}

/** The My Schedule page: starred sessions by day, and in our version a gold box for each time block. */
export function MySchedule({ sessions, blocks }: { sessions: ScheduleSession[]; blocks: string[] }) {
  const t = useTranslations("mySchedule");
  const format = useFormatter();
  const [ids] = useStarred();
  const [ours] = useOurVersion();
  const starred = sessions.filter((s) => ids.includes(s.id));
  const days = [...new Set(starred.map((s) => s.day))];
  const time = (iso: string) => format.dateTime(new Date(iso), CLOCK);
  const dayName = (day: string) =>
    format.dateTime(new Date(`${day}T12:00:00-06:00`), { weekday: "long", month: "long", day: "numeric" });
  return (
    <div>
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      <p className="mt-2 text-muted">{t("intro")}</p>
      {starred.length === 0 && <p className="mt-4 rounded bg-wash p-3">{t("empty")}</p>}
      {days.map((day) => (
        <section key={day} className="mt-5">
          <h2 className="bg-wash px-2 py-1 text-sm font-semibold">{dayName(day)}</h2>
          <ul>
            {starred
              .filter((s) => s.day === day)
              .map((s) => (
                <li key={s.id} className="flex gap-3 border-b border-line py-3">
                  <p className="w-28 shrink-0 text-sm text-muted">
                    {time(s.start)} – {time(s.end)}
                  </p>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold tracking-wide text-muted uppercase">{s.type}</p>
                    <Link href={`/session/${s.id}`} className="font-semibold">
                      {s.title}
                    </Link>
                    <p className="text-sm text-muted">{s.room}</p>
                    <MyScheduleStar sessionId={s.id} />
                  </div>
                </li>
              ))}
          </ul>
        </section>
      ))}
      {ours && (
        <section className="mt-8">
          {blocks.map((start) => (
            <GoldBox
              key={start}
              kind="timeBlock"
              when={format.dateTime(new Date(start), { weekday: "short", month: "short", day: "numeric", ...CLOCK })}
            />
          ))}
        </section>
      )}
    </div>
  );
}
