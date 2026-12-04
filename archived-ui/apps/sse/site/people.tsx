// The presenters page lists every author with their presentations.
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { speakers } from "./programme";

export default async function PresentersPage() {
  const t = await getTranslations("presenters");
  return (
    <>
      <h1 className="text-2xl">{t("title")}</h1>
      <p className="mt-2">{t("intro")}</p>
      <ul className="mt-4 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
        {speakers().map((person) => (
          <li key={person.name} className="border-b border-page py-2 text-sm">
            <span className="font-bold">{person.name}</span>
            {person.affiliation && (
              <span className="text-muted">, {person.affiliation}</span>
            )}
            {person.talks.map((talk) => (
              <Link
                key={talk.id}
                href={`/talk/${talk.id}`}
                className="mt-0.5 block text-steel-dark hover:underline"
              >
                {talk.title}
              </Link>
            ))}
          </li>
        ))}
      </ul>
    </>
  );
}
