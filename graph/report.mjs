// The graph reads the report on one abstract, and takes only the matches among the tester's talks.

/** One abstract's matches, as the matching API gave them among the talks the tester chose: the abstract, how many
 *  talks it was matched against, and each match, best first, with what the two talks share and the two descriptions.
 *  A talk the API listed twice keeps its best listing. */
export function matchesOf(report) {
  if (!report || typeof report.abstract !== "string" || !Array.isArray(report.places)) {
    throw new Error("This is not a report on one abstract: it needs the abstract and its places.");
  }
  const related = report.places.find((place) => place.layout === "related" && place.key === report.abstract);
  if (!related) throw new Error(`The report has no related talks for abstract ${report.abstract}.`);

  const best = new Map();
  for (const connection of related.verdicts) {
    const kept = best.get(connection.talks[1]);
    if (!kept || connection.rank < kept.rank) best.set(connection.talks[1], connection);
  }
  const verdicts = [...best.values()].sort((a, b) => a.rank - b.rank || b.score - a.score);
  return {
    abstract: { id: report.abstract, title: verdicts[0]?.titles[0] ?? null },
    talks: related.pool.length,
    matches: verdicts.map((connection) => ({
      id: connection.talks[1],
      title: connection.titles[1],
      kind: connection.kind,
      shared: connection.shared,
      score: connection.score,
      mainSide: connection.descriptions[0],
      otherSide: connection.descriptions[1],
    })),
  };
}
