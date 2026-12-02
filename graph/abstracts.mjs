// Each talk's title and abstract come from its own file in a folder of the talks' published text.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** A plain talk id: never a path. */
const PLAIN_ID = /^[A-Za-z0-9_-]{1,64}$/;

/** The title and abstract of each of these talks that has a file, `<id>.json`, in the folder; a talk with no file, or
 *  an empty abstract, has no abstract to open. */
export function abstractsOf(folder, ids) {
  const found = {};
  for (const id of ids) {
    if (!PLAIN_ID.test(id)) continue;
    const file = join(folder, `${id}.json`);
    if (!existsSync(file)) continue;
    let talk;
    try {
      talk = JSON.parse(readFileSync(file, "utf8"));
    } catch {
      throw new Error(`${id}.json is not a talk's text: it is not JSON.`);
    }
    found[id] = {
      title: typeof talk.title === "string" && talk.title.trim() ? talk.title : null,
      text: typeof talk.abstract === "string" && talk.abstract.trim() ? talk.abstract : null,
    };
  }
  return found;
}
