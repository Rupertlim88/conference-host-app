// People lists everyone named in the program, by letter, with their presentations.

import { useTranslations } from "next-intl";
import Link from "next/link";

import { people, talk } from "./programme";

const letterOf = (name: string) => name.normalize("NFD").charAt(0).toUpperCase();

export function People() {
  const t = useTranslations("people");
  const letters = [...new Set(people.map((p) => letterOf(p.name)))];
  return (
    <>
      <h1 className="text-2xl font-bold text-band">{t("title")}</h1>
      <p className="mt-1 text-sm text-muted">{t("intro", { count: people.length })}</p>
      <nav aria-label={t("letters")} className="sticky top-0 z-10 mt-4 flex flex-wrap gap-1 bg-page py-2">
        {letters.map((l) => (
          <a key={l} href={`#letter-${l}`} className="rounded border border-line bg-white px-2 py-0.5 text-sm hover:border-accent">
            {l}
          </a>
        ))}
      </nav>
      {letters.map((l) => (
        <section key={l} id={`letter-${l}`} className="mt-4 scroll-mt-14">
          <h2 className="mb-2 text-lg font-semibold">{l}</h2>
          <ul className="divide-y divide-line rounded-lg border border-line bg-white">
            {people
              .filter((p) => letterOf(p.name) === l)
              .map((p) => (
                <li key={p.name} className="p-3">
                  <p className="font-medium">{p.name}</p>
                  {p.affiliation && <p className="text-xs text-muted">{p.affiliation}</p>}
                  <ul className="mt-1 text-sm">
                    {p.talkIds.map((id) => (
                      <li key={id}>
                        <Link href={`/abstract/${id}`} className="text-accent hover:underline">
                          {talk(id)?.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </>
  );
}
