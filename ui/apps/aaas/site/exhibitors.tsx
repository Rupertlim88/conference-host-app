// Exhibitors lists the organisations with a booth at the meeting.
import { useTranslations } from "next-intl";

import { exhibitors } from "./programme";

export function Exhibitors() {
  const t = useTranslations("exhibitors");
  return (
    <div>
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      <p className="mt-2 text-muted">{t("intro")}</p>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {exhibitors.map((e) => (
          <li key={e.id} className="flex items-baseline justify-between gap-3 py-2.5">
            <span className="font-semibold">{e.name}</span>
            <span className="shrink-0 text-sm text-muted">{e.branded ? t("branded") : t("booth")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
