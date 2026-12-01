// The speakers page lists every presenter in the sample, with their affiliation and talks.

import Link from "next/link";
import { useTranslations } from "next-intl";

import { people } from "./programme";
import { Breadcrumbs } from "./schedule";

export function People() {
  const t = useTranslations("people");
  const list = people();
  const letters = [...new Set(list.map((p) => p.name[0]!.toUpperCase()))];
  return (
    <div>
      <Breadcrumbs trail={[{ label: t("title") }]} />
      <h1 className="text-3xl font-black uppercase sm:text-4xl">{t("title")}</h1>
      <p className="mt-2">{t("intro", { count: list.length })}</p>
      <nav aria-label={t("letters")} className="mt-4 flex flex-wrap gap-1">
        {letters.map((l) => (
          <a key={l} href={`#letter-${l}`} className="rounded bg-gray-200 px-2 py-1 text-sm font-bold text-link">
            {l}
          </a>
        ))}
      </nav>
      {letters.map((l) => (
        <section key={l} id={`letter-${l}`} className="mt-6">
          <h2 className="border-b-2 border-band text-xl font-black">{l}</h2>
          <ul className="divide-y divide-gray-200">
            {list
              .filter((p) => p.name[0]!.toUpperCase() === l)
              .map((p) => (
                <li key={p.name} className="py-3">
                  <p className="font-semibold">{p.name}</p>
                  {p.affiliation && <p className="text-sm text-gray-700">{p.affiliation}</p>}
                  <ul className="mt-1 text-sm">
                    {p.talks.map((talk) => (
                      <li key={talk.id}>
                        <Link href={`/talk/${talk.id}`} className="text-link underline">
                          {talk.title}
                        </Link>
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
