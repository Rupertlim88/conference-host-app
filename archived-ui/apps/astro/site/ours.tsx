"use client";

// Our version adds a gold-outlined box in each of five places, and a switch in the header shows or hides them.

import { useTranslations } from "next-intl";
import { createContext, useContext, useState, type ReactNode } from "react";

const YEAR = 60 * 60 * 24 * 365;
const Ours = createContext({ on: false, toggle: () => {} });

/** Holds whether our version is shown, starting from the visitor's last choice, kept in the named cookie. */
export function OursProvider({ cookie, initial, children }: { cookie: string; initial: boolean; children: ReactNode }) {
  const [on, setOn] = useState(initial);
  const toggle = () => {
    document.cookie = `${cookie}=${on ? 0 : 1}; path=/; max-age=${YEAR}; samesite=lax`;
    setOn(!on);
  };
  return <Ours.Provider value={{ on, toggle }}>{children}</Ours.Provider>;
}

/** The header switch between their site and our version. */
export function OursSwitch() {
  const { on, toggle } = useContext(Ours);
  const t = useTranslations("ours");
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={toggle}
      className={`flex flex-col items-start rounded-md border-2 px-3 py-1.5 text-left leading-tight ${
        on ? "border-gold bg-gold text-black" : "border-white bg-accent text-white hover:brightness-110"
      }`}
    >
      <span className="text-sm font-bold uppercase">{on ? t("ourVersion") : t("theirSite")}</span>
      <span className="text-xs">{on ? t("toTheirs") : t("toOurs")}</span>
    </button>
  );
}

export type OurKind = "related" | "tracks" | "day" | "timeBlock" | "session";

/** One gold box where the matching API's results will show, with a label saying what changed; hidden on their site. */
export function OurBox({ kind }: { kind: OurKind }) {
  const { on } = useContext(Ours);
  const t = useTranslations("ours");
  if (!on) return null;
  return (
    <section className="relative mt-6 mb-5 rounded-md border-2 border-gold bg-gold-soft px-4 pt-5 pb-3">
      <span className="absolute -top-3 left-3 rounded bg-gold px-2 py-0.5 text-xs font-semibold text-black">{t(`label.${kind}`)}</span>
      <h2 className="font-bold">{t(`title.${kind}`)}</h2>
      <p className="mt-1 text-sm text-gray-700">{t("waiting")}</p>
    </section>
  );
}
