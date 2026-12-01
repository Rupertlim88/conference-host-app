// Participants lists every speaker and organiser from A to Z, each with the talks and sessions they present.
import { useTranslations } from "next-intl";
import Link from "next/link";

import { people } from "./programme";

const initial = (name: string) => (name.replace(/,.*$/, "").trim().split(" ").pop() ?? name).charAt(0).toUpperCase();

export function People() {
  const t = useTranslations("people");
  const all = people();
  const letters = [...new Set(all.map((p) => initial(p.name)))];
  return (
    <div>
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      <p className="mt-2 text-muted">{t("intro")}</p>
      <nav className="mt-4 flex flex-wrap gap-1 text-sm">
        {letters.map((l) => (
          <a key={l} href={`#letter-${l}`} className="rounded border border-line px-2 py-0.5 no-underline">
            {l}
          </a>
        ))}
      </nav>
      {letters.map((l) => (
        <section key={l} id={`letter-${l}`} className="mt-5">
          <h2 className="bg-wash px-2 py-1 font-semibold">{l}</h2>
          <ul>
            {all
              .filter((p) => initial(p.name) === l)
              .map((p) => (
                <li key={p.name} className="border-b border-line py-2 text-sm">
                  <p>
                    <strong>{p.name}</strong>
                    {p.affiliation && <span className="text-muted">, {p.affiliation}</span>}
                  </p>
                  <ul className="mt-0.5 pl-4">
                    {p.entries.map((e) => (
                      <li key={e.href}>
                        <Link href={e.href}>{e.title}</Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
