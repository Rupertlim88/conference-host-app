"use client";

// Our version adds five gold boxes where the matching API's results will show.
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

const KEY = "aaas-demo-version";
const CHANGED = "aaas-demo-version-changed";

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
    return localStorage.getItem(KEY) === "ours";
  } catch {
    return false;
  }
}

/** Whether our version is on, kept in this browser, and the switch that flips it. */
export function useOurVersion(): [boolean, () => void] {
  const on = useSyncExternalStore(subscribe, read, () => false);
  const flip = () => {
    try {
      localStorage.setItem(KEY, on ? "theirs" : "ours");
    } catch {
      // Storage blocked: the switch cannot be remembered, so it stays as it is.
    }
    window.dispatchEvent(new Event(CHANGED));
  };
  return [on, flip];
}

type Kind = "related" | "sections" | "day" | "timeBlock" | "session";

/** One gold box: a small gold label saying what changed, and the one line shown until the conference API is connected. */
export function GoldBox({ kind, when }: { kind: Kind; when?: string }) {
  const t = useTranslations("ours");
  const [on] = useOurVersion();
  if (!on) return null;
  return (
    <section className="my-5 rounded-md border-2 border-gold px-3 pb-3">
      <span className="relative -top-3 -mb-1 inline-block rounded bg-gold px-2 py-0.5 text-xs font-semibold text-black">
        {t(kind, { when: when ?? "" })}
      </span>
      <p className="text-sm text-muted">{t("waiting")}</p>
    </section>
  );
}
