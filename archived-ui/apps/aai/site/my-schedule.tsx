"use client";
// My planner keeps the sessions a visitor adds, by time block, in their own browser.
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

import { Ours } from "./ours";
import type { TimeBlock } from "./programme";

const SAVED_KEY = "aai-demo:saved";
const listeners = new Set<() => void>();
let savedNow: string | null = null;

function readSaved(): string {
  if (savedNow === null) {
    try {
      savedNow = window.localStorage.getItem(SAVED_KEY) ?? "";
    } catch {
      savedNow = "";
    }
  }
  return savedNow;
}

function toggle(id: string) {
  const ids = new Set(readSaved().split(",").filter(Boolean));
  if (ids.has(id)) ids.delete(id);
  else ids.add(id);
  savedNow = [...ids].join(",");
  try {
    window.localStorage.setItem(SAVED_KEY, savedNow);
  } catch {
    // the list still holds for this visit
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function useSaved(): Set<string> {
  const raw = useSyncExternalStore(subscribe, readSaved, () => "");
  return new Set(raw.split(",").filter(Boolean));
}

export function StarButton({ id }: { id: string }) {
  const t = useTranslations("session");
  const saved = useSaved().has(id);
  return (
    <button
      type="button"
      aria-pressed={saved}
      onClick={() => toggle(id)}
      className={`border px-3 py-1.5 text-sm font-semibold ${saved ? "border-indigo-brand bg-indigo-brand text-white" : "border-indigo-brand text-indigo-brand hover:bg-panel"}`}
    >
      {saved ? `★ ${t("saved")}` : `☆ ${t("save")}`}
    </button>
  );
}

export function MySchedule({ blocks }: { blocks: TimeBlock[] }) {
  const t = useTranslations("mySchedule");
  const format = useFormatter();
  const saved = useSaved();
  const days = [...new Set(blocks.map((b) => b.day))];
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-indigo-brand sm:text-4xl">{t("title")}</h1>
      <p>{t("intro")}</p>
      <p className="font-semibold">{saved.size === 0 ? t("empty") : t("count", { count: saved.size })}</p>
      {days.map((day) => (
        <section key={day}>
          <h2 className="border-b-3 border-coral pb-1 text-xl font-bold text-indigo-brand">{format.dateTime(blocks.find((b) => b.day === day)!.moment, "day")}</h2>
          <ul className="divide-y divide-line">
            {blocks
              .filter((b) => b.day === day)
              .map((block) => {
                const mine = block.sessions.filter((s) => saved.has(s.id));
                return (
                  <li key={`${block.day}-${block.start}`} className="grid gap-x-3 py-2 sm:grid-cols-[4rem_1fr]">
                    <span className="font-semibold">{format.dateTime(block.moment, "time")}</span>
                    <div>
                      {mine.length === 0 ? (
                        <p className="text-sm text-neutral-500">{t("nothingAt")}</p>
                      ) : (
                        <ul className="space-y-1">
                          {mine.map((s) => (
                            <li key={s.id} className="flex flex-wrap items-baseline gap-x-3">
                              <Link href={`/sessions/${s.id}`}>{s.title}</Link>
                              <span className="text-sm text-neutral-500">{s.room}</span>
                              <button type="button" onClick={() => toggle(s.id)} className="text-sm text-indigo-brand underline">
                                {t("remove")}
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                      <Ours change="timeBlock" />
                    </div>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
