"use client";
// Our version adds gold boxes where the matching API's results will show, and a switch that shows them.
import { useTranslations } from "next-intl";
import { useEffect, useSyncExternalStore } from "react";

const KEY = "version";
const CHANGED = "versionchange";

const ourVersionShown = () =>
  document.documentElement.dataset.version === "ours";

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  return () => window.removeEventListener(CHANGED, onChange);
}

function show(ours: boolean) {
  document.documentElement.dataset.version = ours ? "ours" : "theirs";
  try {
    localStorage.setItem(KEY, ours ? "ours" : "theirs");
  } catch {
    // Storage is blocked: the choice lasts until the page is reloaded.
  }
  window.dispatchEvent(new Event(CHANGED));
}

/** One button that flips between the society's site and our version, and remembers the choice. */
export function VersionSwitch() {
  const t = useTranslations("ours");
  const ours = useSyncExternalStore(subscribe, ourVersionShown, () => false);
  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) === "ours") show(true);
    } catch {
      // Storage is blocked: start on their site.
    }
  }, []);
  const side = (on: boolean) =>
    `rounded-full px-3 py-1 ${on ? "bg-white text-teal" : "text-white/80"}`;
  return (
    <div className="flex items-center gap-3">
      <p
        className="text-[11px] leading-tight text-white/90 sm:text-xs"
        aria-live="polite"
      >
        {t(ours ? "showingOurs" : "showingTheirs")}
      </p>
      <button
        type="button"
        role="switch"
        aria-checked={ours}
        aria-label={t("switchLabel")}
        onClick={() => show(!ours)}
        className="flex shrink-0 rounded-full border border-white/40 p-0.5 text-xs font-semibold"
      >
        <span className={side(!ours)}>{t("theirs")}</span>
        <span className={side(ours)}>{t("ours")}</span>
      </button>
    </div>
  );
}

export type OursKind = "related" | "tracks" | "day" | "block" | "session";

/** A gold box that marks one of our changes; it shows only in our version. */
export function Ours({ kind }: { kind: OursKind }) {
  const t = useTranslations("ours");
  return (
    <aside className="my-5 hidden rounded-lg border-2 border-gold bg-gold-soft p-4 in-data-[version=ours]:block">
      <p className="inline-block rounded bg-gold px-2 py-0.5 text-xs font-bold tracking-wide text-white uppercase">
        {t("change", { what: t(kind) })}
      </p>
      <p className="mt-2 font-serif text-lg font-bold text-teal">
        {t(`${kind}Title`)}
      </p>
      <p className="mt-1 text-sm">{t("waiting")}</p>
    </aside>
  );
}
