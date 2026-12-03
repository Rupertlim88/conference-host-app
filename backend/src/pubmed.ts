// Papers are read from PubMed by their ids, with the text the conference API was given.

/** A paper as PubMed gives it: its PubMed id, title and abstract. */
export interface Paper {
  id: string;
  title: string;
  abstract: string;
}

const EFETCH = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi";
/** The most ids one efetch request is given. */
const IDS_PER_READ = 200;
const KEPT_FOR_MS = 24 * 3600_000;

const ESCAPES: Record<string, string> = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" };

/** XML's escapes undone, named and numbered alike. */
function unescape(text: string): string {
  return text.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|lt|gt|amp|quot|apos);/g, (_, name: string) =>
    name.startsWith("#x")
      ? String.fromCodePoint(parseInt(name.slice(2), 16))
      : name.startsWith("#")
        ? String.fromCodePoint(parseInt(name.slice(1), 10))
        : ESCAPES[name]!,
  );
}

/** All the text inside an element: its markup left out, its escapes undone. */
const textOf = (inner: string) => unescape(inner.replace(/<[^>]*>/g, ""));

/** One article's id, title and abstract, or null when it has no abstract. The id is the first PMID, the article's own;
 *  the abstract is the article's, not another language's. */
function readArticle(xml: string): Paper | null {
  const id = /<PMID[^>]*>\s*([0-9]+)\s*<\/PMID>/.exec(xml)?.[1];
  const title = /<ArticleTitle[^>]*>([\s\S]*?)<\/ArticleTitle>/.exec(xml)?.[1];
  const abstract = /<Abstract>([\s\S]*?)<\/Abstract>/.exec(xml)?.[1];
  if (!id || title === undefined || abstract === undefined) return null;
  const parts = [...abstract.matchAll(/<AbstractText([^>]*)>([\s\S]*?)<\/AbstractText>/g)].map(([, attributes, inner]) => {
    const label = /\bLabel="([^"]*)"/.exec(attributes!)?.[1];
    const text = textOf(inner!).trim();
    return label ? `${unescape(label)}: ${text}` : text;
  });
  const joined = parts.join(" ");
  return joined.trim() ? { id, title: textOf(title).trim(), abstract: joined } : null;
}

/** Reads papers from PubMed by id. What is read is kept for a day; a failed read gives null and is never kept. */
export function createPubmed({ fetcher = fetch, now = Date.now }: { fetcher?: typeof fetch; now?: () => number } = {}) {
  const kept = new Map<string, { at: number; papers: Map<string, Paper> }>();

  async function read(ids: string[]): Promise<Paper[] | null> {
    const url = new URL(EFETCH);
    url.search = new URLSearchParams({ db: "pubmed", retmode: "xml", id: ids.join(",") }).toString();
    try {
      const res = await fetcher(url, { signal: AbortSignal.timeout(10_000) });
      if (!res.ok) return null;
      const xml = await res.text();
      return [...xml.matchAll(/<PubmedArticle>([\s\S]*?)<\/PubmedArticle>/g)].flatMap(([, article]) => readArticle(article!) ?? []);
    } catch {
      return null;
    }
  }

  return {
    /** The papers with these ids that have an abstract, by id, or null when PubMed could not be read. */
    async papers(ids: string[]): Promise<Map<string, Paper> | null> {
      const key = ids.join(",");
      const hit = kept.get(key);
      if (hit && now() - hit.at < KEPT_FOR_MS) return hit.papers;
      const papers = new Map<string, Paper>();
      for (let i = 0; i < ids.length; i += IDS_PER_READ) {
        const part = await read(ids.slice(i, i + IDS_PER_READ));
        if (!part) return null;
        for (const paper of part) papers.set(paper.id, paper);
      }
      kept.set(key, { at: now(), papers });
      return papers;
    },
  };
}

export type Pubmed = ReturnType<typeof createPubmed>;
