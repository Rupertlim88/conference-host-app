"use client";
// My Schedule keeps the sessions a visitor saves, in this browser, and lists them by day and time block.
import { Star } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

import { useVersion } from "./frame";
import { GoldBox } from "./ours";

const KEY = "ana-demo-schedule";
let saved: string[] | null = null;

function readSaved(): string[] {
  if (saved === null) {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      saved = Array.isArray(stored) ? stored.filter((id): id is string => typeof id === "string") : [];
    } catch {
      saved = [];
    }
  }
  return saved;
}

function toggle(id: string) {
  const current = readSaved();
  saved = current.includes(id) ? current.filter((s) => s !== id) : [...current, id];
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {
    // The list still holds until the page is reloaded.
  }
  window.dispatchEvent(new Event(KEY));
}

function subscribe(onChange: () => void) {
  window.addEventListener(KEY, onChange);
  return () => window.removeEventListener(KEY, onChange);
}

const NONE: string[] = [];
const useSaved = () => useSyncExternalStore(subscribe, readSaved, () => NONE);

export function StarButton({ sessionId }: { sessionId: string }) {
  const t = useTranslations("mySchedule");
  const isSaved = useSaved().includes(sessionId);
  return (
    <button
      type="button"
      aria-pressed={isSaved}
      onClick={() => toggle(sessionId)}
      className="inline-flex items-center gap-2 rounded border border-coral px-3 py-1.5 text-sm font-semibold text-coral"
    >
      <Star className={`size-4 ${isSaved ? "fill-coral text-coral" : ""}`} aria-hidden />
      {isSaved ? t("remove") : t("add")}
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
}

/** The time blocks of one day: each start time, with the given sessions that start then. */
function blocksOf(sessions: ScheduleSession[]): [string, ScheduleSession[]][] {
  const blocks = new Map<string, ScheduleSession[]>();
  for (const s of [...sessions].sort((a, b) => a.start.localeCompare(b.start))) blocks.set(s.start, [...(blocks.get(s.start) ?? []), s]);
  return [...blocks];
}

export function MySchedule({ days, sessions }: { days: string[]; sessions: ScheduleSession[] }) {
  const t = useTranslations("mySchedule");
  const format = useFormatter();
  const ids = useSaved();
  const ours = useVersion() === "ours";
  const time = (iso: string) => format.dateTime(new Date(iso), { hour: "numeric", minute: "2-digit" });
  const count = sessions.filter((s) => ids.includes(s.id)).length;
  return (
    <div className="space-y-4">
      <h1>{t("title")}</h1>
      <p className="text-sm text-muted">{count === 0 ? t("empty") : t("count", { count })}</p>
      {days.map((day) => {
        // Their site shows only the time blocks holding a saved session; our version shows every one, for its picks.
        const blocks = blocksOf(sessions.filter((s) => s.day === day))
          .map(([start, list]) => ({ start, mine: list.filter((s) => ids.includes(s.id)) }))
          .filter((block) => ours || block.mine.length > 0);
        if (blocks.length === 0) return null;
        return (
          <section key={day} className="space-y-2">
            <h2 className="border-b-2 border-coral pb-1 text-base">
              {format.dateTime(new Date(`${day}T18:00:00Z`), { weekday: "long", month: "long", day: "numeric" })}
            </h2>
            {blocks.map(({ start, mine }) => (
              <div key={start} className="rounded border border-line p-3">
                <p className="text-xs font-semibold text-muted">{time(start)}</p>
                {mine.map((s) => (
                  <p key={s.id} className="text-sm">
                    <Link href={`/sessions/${s.id}`} className="font-semibold">
                      {s.title}
                    </Link>
                    <span className="block text-xs text-muted">{t("row", { start: time(s.start), end: time(s.end), room: s.room })}</span>
                  </p>
                ))}
                <GoldBox change="timeBlock" />
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}
