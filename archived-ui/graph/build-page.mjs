// Builds the matches graph's page and its sign-in page into strings, for the AMS UI to serve.
//
// The page inlines its drawing from the graph's own functions. Run by Node, they are read as written; bundled into
// the app, they would be renamed and the inlined code would break. So the page is built here, once, into a string
// the app imports, and the graph's tests fail while it is out of date. Usage: npm run graph-page
import { writeFileSync } from "node:fs";

import { graphPage } from "../graph/page.mjs";
import { signInPage } from "../graph/sign-in.mjs";

const out = new URL("../graph/page.built.mjs", import.meta.url);
writeFileSync(
  out,
  `// Built from the matches graph's own files by npm run graph-page; never edited by hand.\nexport const graphPageHtml = ${JSON.stringify(graphPage())};\nexport const signInPageHtml = ${JSON.stringify(signInPage())};\n`,
);
console.log("Wrote graph/page.built.mjs.");
