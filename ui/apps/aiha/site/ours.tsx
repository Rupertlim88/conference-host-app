"use client";
// Our version adds a gold box wherever the matching API's results will show.
import { useTranslations } from "next-intl";

import { useKept } from "./keep";

/** The five places our version changes: one for each kind of match the matching API works out. */
export type Change = "related" | "tracks" | "day" | "block" | "session";

const useOurs = () => {
  const [version, setVersion] = useKept("version", "theirs");
  return [version === "ours", (ours: boolean) => setVersion(ours ? "ours" : "theirs")] as const;
};

/** The header switch between the society's site as it is and our version of it. */
export function VersionSwitch() {
  const t = useTranslations("ours");
  const [ours, setOurs] = useOurs();
  return (
    <button
      type="button"
      onClick={() => setOurs(!ours)}
      className={`my-2 rounded border-2 px-3 py-1.5 text-xs font-semibold text-white sm:text-sm ${ours ? "border-gold bg-gold/30" : "border-white/60"}`}
    >
      {t(ours ? "viewingOurs" : "viewingTheirs")} · <span className="underline">{t(ours ? "toTheirs" : "toOurs")}</span>
    </button>
  );
}

/** A gold-outlined box saying what our version changed here; until the conference API is connected it holds one line. */
export function OurBox({ change }: { change: Change }) {
  const t = useTranslations("ours");
  const [ours] = useOurs();
  if (!ours) return null;
  return (
    <aside className="my-5 rounded-lg border-2 border-gold bg-gold/5 p-4">
      <p className="mb-2 inline-block rounded bg-gold px-2 py-0.5 text-xs font-bold text-ink">{t(change)}</p>
      <p className="text-sm">{t("waiting")}</p>
    </aside>
  );
}
