// A session's page shows its time, place, chairs and talks, with the talks that match yours marked.
import Link from "next/link";
import type { SessionPage, SessionTalk } from "@repo/host-contracts";

import { day, days, time, timeSpan } from "./clock";
import { MatchLine, plural } from "./marks";
import { Shell } from "./shell";

function TalkCard({ talk, poster }: { talk: SessionTalk; poster: boolean }) {
  if (talk.kind === "break") {
    return (
      <p className="quiet">
        {talk.start && `${time(talk.start)} · `}
        {talk.title}
      </p>
    );
  }
  return (
    <div className="stack" id={`talk-${talk.id}`}>
      <Link prefetch={false} className={talk.match ? "card hot" : "card"} href={`/talks/${talk.id}`}>
        <span className="eb">
          {talk.number && <span className="code">{talk.number}</span>} {!poster && talk.start ? time(talk.start) : ""}
        </span>
        <span className="tt">{talk.title}</span>
        {talk.presenter && <span className="inf">{talk.presenter}</span>}
        {talk.yours && <span className="own">Your talk</span>}
      </Link>
      {talk.match && <MatchLine matches={[talk.match]} />}
    </div>
  );
}

export function SessionView({ page }: { page: SessionPage }) {
  const s = page.session;
  const home = s.conferences[0];
  const poster = /poster/i.test(s.kind);
  const shown = page.talks.filter((t) => t.kind !== "break");
  const matched = shown.filter((t) => t.match);
  const back = home
    ? { href: `/conferences/${home.id}${s.date ? `?day=${s.date}` : ""}`, label: `${home.title}${s.date ? ` · ${day(s.date)}` : ""}` }
    : { href: s.date ? `/calendar?day=${s.date}` : "/calendar", label: "Meeting Calendar" };
  const when = [s.date && days(s.date, s.date), s.start && timeSpan(s.start, s.end), s.room].filter(Boolean).join(" · ");
  const first = matched[0];
  return (
    <Shell owner={page.frame.owner} current={home ? "conferences" : "calendar"}>
      <Link prefetch={false} className="back" href={back.href}>
        ‹ {back.label}
      </Link>
      <section className="ticket">
        <p className="eb">{[s.kind, ...s.conferences.map((c) => c.title)].join(" · ")}</p>
        <h1>
          {s.number && <span className="code">{s.number}</span>} {s.title}
        </h1>
        <p className="sub-info">{when || "Time not set"}</p>
        {first && (
          <a className="hot-line" href={`#talk-${first.id}`}>
            <span className="dot" aria-hidden="true" />
            <b>
              {matched.length === 1
                ? `${poster ? "Poster" : "Talk"} ${first.number} matches yours`
                : `${plural(matched.length, poster ? "poster" : "talk")} match yours`}
            </b>
            <em>Show ›</em>
          </a>
        )}
      </section>
      {s.building && <p className="note">{s.room ? `${s.room}, ${s.building}` : s.building}</p>}
      {s.chairs && <p className="chairs">{s.chairs}</p>}
      <h2 className="count">
        {poster && s.start
          ? `${plural(shown.length, "poster")}, all up ${timeSpan(s.start, s.end)}`
          : plural(shown.length, poster ? "poster" : "talk")}
      </h2>
      <div className="list">
        {page.talks.map((t) => (
          <TalkCard key={t.id} talk={t} poster={poster} />
        ))}
      </div>
    </Shell>
  );
}
