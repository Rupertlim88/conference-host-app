// The speakers page lists everyone named on a talk, by surname, with links to their talks.
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { Band } from "./frame";
import { people, surname } from "./programme";

export async function PeoplePage({ letter }: { letter: string }) {
  const t = await getTranslations("people");
  const everyone = people();
  const initial = (name: string) => surname(name).charAt(0).toUpperCase();
  const letters = [...new Set(everyone.map((p) => initial(p.name)))].filter((l) => /[A-Z]/.test(l)).sort();
  const current = letters.includes(letter.toUpperCase()) ? letter.toUpperCase() : (letters[0] ?? "A");
  return (
    <>
      <Band title={t("title")}>{t("intro", { count: everyone.length })}</Band>
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-8">
      <ul className="flex flex-wrap gap-1">
        {letters.map((l) => (
          <li key={l}>
            <Link
              href={`/speakers?letter=${l}`}
              className={`block w-8 rounded border py-1 text-center text-sm ${l === current ? "border-plum bg-plum text-white" : "border-line"}`}
            >
              {l}
            </Link>
          </li>
        ))}
      </ul>
      <ul className="divide-y divide-line">
        {everyone
          .filter((p) => initial(p.name) === current)
          .map((p) => (
            <li key={p.name} className="py-2 text-sm">
              <p className="font-semibold">{p.name}</p>
              <ul className="ml-4 list-disc">
                {p.talks.map((talk) => (
                  <li key={talk.id}>
                    <Link href={`/abstracts/${talk.id}`}>{talk.title}</Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
      </ul>
      </div>
    </>
  );
}
