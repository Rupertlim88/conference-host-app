"use client";

// My Agenda keeps the presentations a visitor adds, on their own device.

import { CalendarCheck, CalendarPlus } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";
import { useSyncExternalStore } from "react";

import { TimeBlockPicks } from "./ours";
import type { ScheduleItem } from "./programme";

const SCHEDULE_KEY = "agenda-atlas-agenda";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readSaved() {
  try {
    return localStorage.getItem(SCHEDULE_KEY) ?? "";
  } catch {
    return "";
  }
}

/** The saved ids, kept as one space-separated string so the store's snapshot stays stable. */
function useSaved(): string[] {
  const saved = useSyncExternalStore(subscribe, readSaved, () => "");
  return saved.split(" ").filter(Boolean);
}

function toggle(id: string) {
  const saved = readSaved().split(" ").filter(Boolean);
  const next = saved.includes(id) ? saved.filter((s) => s !== id) : [...saved, id];
  try {
    localStorage.setItem(SCHEDULE_KEY, next.join(" "));
  } catch {
    // Storage blocked: nothing can be kept.
  }
  listeners.forEach((listener) => listener());
}

/** Adds one presentation to My Agenda, or takes it out again. */
export function ScheduleButton({ id }: { id: string }) {
  const t = useTranslations("schedule");
  const added = useSaved().includes(id);
  const Icon = added ? CalendarCheck : CalendarPlus;
  return (
    <button
      type="button"
      aria-pressed={added}
      onClick={() => toggle(id)}
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${
        added ? "border-accent bg-accent text-white" : "border-accent bg-white text-accent hover:bg-accent/10"
      }`}
    >
      <Icon className="size-4" aria-hidden />
      {t(added ? "added" : "add")}
    </button>
  );
}

/** The visitor's saved presentations, by day and time, with the gold box for each time block in our version. */
export function MySchedule({ items }: { items: ScheduleItem[] }) {
  const t = useTranslations("schedule");
  const format = useFormatter();
  const saved = useSaved();
  const mine = items.filter((i) => saved.includes(i.id)).sort((a, b) => (a.day + a.start).localeCompare(b.day + b.start));
  const days = [...new Set(mine.map((i) => i.day))];
  return (
    <>
      <h1 className="text-2xl font-bold text-band">{t("title")}</h1>
      <p className="mt-1 text-sm text-muted">{t("intro")}</p>
      <TimeBlockPicks />
      {mine.length === 0 && <p className="mt-6 rounded-lg border border-line bg-white p-6 text-sm text-muted">{t("empty")}</p>}
      {days.map((day) => (
        <section key={day} className="mt-6">
          <h2 className="mb-2 font-semibold">
            {format.dateTime(new Date(`${day}T12:00:00Z`), { weekday: "long", day: "numeric", month: "long" })}
          </h2>
          <ul className="space-y-2">
            {mine
              .filter((i) => i.day === day)
              .map((i) => (
                <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-white p-3">
                  <div>
                    <p className="text-xs text-muted">
                      {i.start}–{i.end} · {i.sessionTitle}
                    </p>
                    <Link href={`/abstract/${i.id}`} className="font-medium text-accent hover:underline">
                      {i.title}
                    </Link>
                  </div>
                  <button type="button" onClick={() => toggle(i.id)} className="text-xs font-semibold text-muted hover:text-ink">
                    {t("remove")}
                  </button>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </>
  );
}
