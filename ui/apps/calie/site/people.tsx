// The speakers page lists every speaker with their talks.
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { people } from "./programme";

export async function PeoplePage() {
  const t = await getTranslations("people");
  const everyone = people();
  return (
    <div>
      <h2 className="text-3xl font-bold">{t("title")}</h2>
      <p className="mt-2">{t("intro", { count: everyone.length })}</p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {everyone.map((p) => (
          <li key={p.name} className="rounded-xl bg-brand-soft p-5">
            <p className="text-lg font-bold">{p.name}</p>
            {p.affiliation && <p className="text-sm">{p.affiliation}</p>}
            <ul className="mt-2 text-sm">
              {p.talks.map((talk) => (
                <li key={talk.id}>
                  <Link href={`/talk/${talk.id}`} className="underline">
                    {talk.title}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
