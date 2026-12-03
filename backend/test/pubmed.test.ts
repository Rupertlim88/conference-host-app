import { describe, expect, test } from "vitest";

import { createPubmed } from "../src/pubmed";

// Made-up articles in efetch's form: a title with markup inside it, an abstract in labelled parts, XML's escapes, a
// second id that a later citation names, and an article with no abstract.
const XML = `<?xml version="1.0" ?>
<!DOCTYPE PubmedArticleSet PUBLIC "-//NLM//DTD PubMedArticle, 1st January 2025//EN" "https://dtd.nlm.nih.gov/ncbi/pubmed/out/pubmed_250101.dtd">
<PubmedArticleSet>
<PubmedArticle><MedlineCitation Status="Publisher" Owner="NLM"><PMID Version="1">111</PMID><Article PubModel="Electronic">
<ArticleTitle>  Hail in <i>Colorado</i> &amp; Kansas.  </ArticleTitle>
<Abstract><AbstractText Label="BACKGROUND">  Hail &lt;5 cm   falls. </AbstractText><AbstractText Label="RESULTS" NlmCategory="RESULTS">It melts&#x2014;fast&#8230;</AbstractText></Abstract>
</Article></MedlineCitation><PubmedData><ReferenceList><Reference><ArticleIdList><ArticleId IdType="pubmed">999</ArticleId></ArticleIdList></Reference></ReferenceList></PubmedData></PubmedArticle>
<PubmedArticle><MedlineCitation><PMID Version="1">222</PMID><Article><ArticleTitle>Ozone after storms</ArticleTitle>
<Abstract><AbstractText>We measure ozone.</AbstractText></Abstract><OtherAbstract><AbstractText>Not this one.</AbstractText></OtherAbstract>
</Article><CommentsCorrectionsList><CommentsCorrections><PMID Version="1">444</PMID></CommentsCorrections></CommentsCorrectionsList></MedlineCitation></PubmedArticle>
<PubmedArticle><MedlineCitation><PMID Version="1">333</PMID><Article><ArticleTitle>A letter with no abstract</ArticleTitle></Article></MedlineCitation></PubmedArticle>
</PubmedArticleSet>`;

function pubmed(answers: (() => Response)[], now = { t: 0 }) {
  const asked: string[] = [];
  const reader = createPubmed({
    fetcher: async (url) => {
      asked.push(String(url));
      const next = answers.shift();
      if (!next) throw new Error("no more answers");
      return next();
    },
    now: () => now.t,
  });
  return { reader, asked, now };
}

const ok = (body = XML) => () => new Response(body, { status: 200 });

describe("reading papers from PubMed", () => {
  test("gives each paper's id, title and abstract, with the text the conference API was given", async () => {
    const { reader } = pubmed([ok()]);
    const papers = await reader.papers(["111", "222", "333"]);
    expect(papers).toEqual(
      new Map([
        ["111", { id: "111", title: "Hail in Colorado & Kansas.", abstract: "BACKGROUND: Hail <5 cm   falls. RESULTS: It melts—fast…" }],
        ["222", { id: "222", title: "Ozone after storms", abstract: "We measure ozone." }],
      ]),
    );
  });

  test("asks PubMed's efetch for the ids, as XML, up to 200 at a time", async () => {
    const ids = Array.from({ length: 250 }, (_, i) => String(1000 + i));
    const { reader, asked } = pubmed([ok("<PubmedArticleSet/>"), ok("<PubmedArticleSet/>")]);
    await reader.papers(ids);
    expect(asked).toHaveLength(2);
    const first = new URL(asked[0]!);
    expect(first.origin + first.pathname).toBe("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi");
    expect(first.searchParams.get("db")).toBe("pubmed");
    expect(first.searchParams.get("retmode")).toBe("xml");
    expect(first.searchParams.get("id")!.split(",")).toEqual(ids.slice(0, 200));
    expect(new URL(asked[1]!).searchParams.get("id")!.split(",")).toEqual(ids.slice(200));
  });

  test("keeps what it read for a day, then reads again", async () => {
    const { reader, asked, now } = pubmed([ok(), ok()]);
    await reader.papers(["111", "222"]);
    now.t = 23 * 3600_000;
    expect((await reader.papers(["111", "222"]))?.size).toBe(2);
    expect(asked).toHaveLength(1);
    now.t = 25 * 3600_000;
    await reader.papers(["111", "222"]);
    expect(asked).toHaveLength(2);
  });

  test("a failed read gives nothing and is never kept, so the next request tries again", async () => {
    const { reader, asked } = pubmed([
      () => new Response("busy", { status: 429 }),
      () => {
        throw new TypeError("fetch failed");
      },
      ok(),
    ]);
    expect(await reader.papers(["111"])).toBeNull();
    expect(await reader.papers(["111"])).toBeNull();
    expect((await reader.papers(["111"]))?.get("111")?.title).toBe("Hail in Colorado & Kansas.");
    expect(asked).toHaveLength(3);
  });
});
