"use client";

// My Schedule keeps the sessions a visitor saves in their own browser and lists them by time block.

import { Bookmark, BookmarkCheck } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

import { OurBox } from "./ours";
import type { TimeBlock } from "./programme";

const KEY = "my-schedule";
const EVENT = "my-schedule-change";

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** The ids of the sessions this visitor saved; none while the page is drawn on the server. */
function useSaved(): string[] {
  const raw = useSyncExternalStore(subscribe, read, () => "");
  return raw ? raw.split(",") : [];
}

function toggle(id: string, saved: string[]) {
  const next = saved.includes(id) ? saved.filter((s) => s !== id) : [...saved, id];
  try {
    localStorage.setItem(KEY, next.join(","));
  } catch {
    // Storage blocked: the choice lasts until the page is left.
  }
  window.dispatchEvent(new Event(EVENT));
}

/** The bookmark that adds a session to My Schedule, or takes it off. */
export function SaveButton({ id }: { id: string }) {
  const t = useTranslations("mySchedule");
  const saved = useSaved();
  const on = saved.includes(id);
  const Icon = on ? BookmarkCheck : Bookmark;
  return (
    <button
      type="button"
      onClick={() => toggle(id, saved)}
      aria-pressed={on}
      className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-violet hover:underline"
    >
      <Icon className="size-5" aria-hidden />
      {on ? t("saved") : t("save")}
    </button>
  );
}

/** Every time block of the meeting, with the sessions saved in it and our pick for it. */
export function MySchedule({ blocks }: { blocks: TimeBlock[] }) {
  const t = useTranslations("mySchedule");
  const format = useFormatter();
  const saved = useSaved();
  const days = [...new Set(blocks.map((b) => b.day))];
  const clock = (time: string) => format.dateTime(new Date(`2000-01-01T${time}:00Z`), { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-3xl text-navy sm:text-4xl">{t("title")}</h1>
      <p className="mt-2 max-w-2xl">{t("intro", { count: saved.length })}</p>
      {days.map((day) => (
        <section key={day} className="mt-8">
          <h2 className="bg-sky px-4 py-2 font-semibold">
            {format.dateTime(new Date(`${day}T12:00:00Z`), { weekday: "long", month: "short", day: "numeric", year: "numeric" })}
          </h2>
          <ol className="divide-y divide-gray-200 border border-gray-200">
            {blocks
              .filter((b) => b.day === day)
              .map((b) => {
                const mine = b.sessions.filter((s) => saved.includes(s.id));
                return (
                  <li key={b.start} className="px-4 py-3">
                    <h3 className="font-bold">
                      {t("block", { time: clock(b.start), count: b.sessions.length })}
                    </h3>
                    {mine.length === 0 ? (
                      <p className="text-sm text-gray-600">{t("none")}</p>
                    ) : (
                      <ul className="mt-1 space-y-1">
                        {mine.map((s) => (
                          <li key={s.id} className="flex flex-wrap items-center gap-3">
                            <Link href={`/session/${s.id}`} className="font-semibold text-brand hover:underline">
                              {s.code} - {s.title}
                            </Link>
                            <SaveButton id={s.id} />
                          </li>
                        ))}
                      </ul>
                    )}
                    <OurBox kind="timeBlock" />
                  </li>
                );
              })}
          </ol>
        </section>
      ))}
    </div>
  );
}
