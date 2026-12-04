// The presenters page lists everyone who presents a talk in the sample, with their city and talks.

import Link from "next/link";
import { useTranslations } from "next-intl";

import { people } from "./programme";
import { Banner, Breadcrumbs } from "./schedule";

export function People() {
  const t = useTranslations("people");
  const list = people();
  return (
    <div>
      <Banner title={t("title")} />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Breadcrumbs trail={[{ label: t("title") }]} />
        <h1 className="text-3xl text-navy sm:text-4xl">{t("title")}</h1>
        <p className="mt-2">{t("intro", { count: list.length })}</p>
        <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
          {list.map((p) => (
            <li key={p.name} className="border-b border-gray-200 py-3">
              <p className="font-semibold">{p.name}</p>
              {p.affiliation && <p className="text-sm text-gray-600">{p.affiliation}</p>}
              <ul className="mt-1 text-sm">
                {p.talks.map((talk) => (
                  <li key={talk.id}>
                    <Link href={`/talk/${talk.id}`} className="text-brand hover:underline">
                      {talk.number ? `${talk.number} | ${talk.title}` : talk.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
