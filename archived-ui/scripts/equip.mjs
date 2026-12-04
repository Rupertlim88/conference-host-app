// Says which UI is equipped, equips another, or runs a task for the equipped UI: the host app's rule that one setting
// says which UI is equipped, and one command changes it. The setting is one line in ui/equipped; with no setting, AMS
// is equipped.
//
//     npm run equip               prints the equipped UI
//     npm run equip -- asco       equips the UI in ui/apps/asco
//     npm run dev                 runs the equipped UI (node scripts/equip.mjs --turbo dev)
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SETTING = "ui/equipped";
const DEFAULT_UI = "ams";

/** Every UI: each folder in ui/apps that holds a package manifest, in order. */
export function uiIds(root) {
  const apps = join(root, "ui/apps");
  return readdirSync(apps, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(apps, entry.name, "package.json")))
    .map((entry) => entry.name)
    .sort();
}

function mustBeUi(root, ui) {
  const uis = uiIds(root);
  if (!uis.includes(ui)) throw new Error(`"${ui}" is not a UI; the UIs are: ${uis.join(", ")}`);
}

/** The UI the setting names, or AMS when there is no setting. */
export function equipped(root) {
  const path = join(root, SETTING);
  const ui = existsSync(path) ? readFileSync(path, "utf8").trim() : DEFAULT_UI;
  mustBeUi(root, ui);
  return ui;
}

/** Equips a UI that exists, by writing the setting. */
export function equip(root, ui) {
  mustBeUi(root, ui);
  writeFileSync(join(root, SETTING), `${ui}\n`);
}

/** Turborepo's arguments to run a task for the equipped UI only. */
export function turboArgs(root, task) {
  return ["run", task, `--filter=./ui/apps/${equipped(root)}`];
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const [first, second] = process.argv.slice(2);
  try {
    if (first === "--turbo") {
      const { status } = spawnSync("turbo", turboArgs(root, second), { cwd: root, stdio: "inherit" });
      process.exit(status ?? 1);
    }
    if (first) equip(root, first);
    console.log(`equipped: ${equipped(root)}`);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
