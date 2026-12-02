// A made-up report on one abstract, in the form the host app's tester report has: no real conference's text.

const connection = (other, title, rank, score, kind, shared, mainSide, otherSide) => ({
  talks: ["100", other],
  titles: ["Tree rings as a yearly climate record", title],
  restriction: { type: "talks" },
  rank,
  score,
  kind,
  shared,
  descriptions: [mainSide, otherSide],
  methods: [],
  programmeVersion: "pv_test",
});

export const report = {
  abstract: "100",
  sentProgrammeVersion: "pv_test",
  matchesProgrammeVersion: "pv_test",
  places: [
    {
      layout: "related",
      key: "100",
      pool: ["101", "102", "103", "104"],
      shown: ["101", "102"],
      verdicts: [
        connection("102", "Ice cores <dated> by ash & acid", 2, 0.71, "unexpected", ["technique"], "Counts yearly layers.", "Counts yearly layers in ice."),
        connection("101", "Lake sediments as a yearly record", 1, 0.86, "core", ["intention", "technique"], "Reads a yearly record.", "Reads yearly mud layers."),
      ],
      notJudged: ["103", "104"],
    },
    { layout: "day", key: "2027-01-11", pool: ["101"], shown: ["101"], verdicts: [], notJudged: [] },
  ],
};
