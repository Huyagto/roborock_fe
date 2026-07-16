import { readdir, rmdir } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(process.argv[2] || "src");
let removed = 0;

async function clean(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) await clean(path.join(directory, entry.name));
  }
  if (directory === root) return;
  if ((await readdir(directory)).length) return;
  if (!directory.startsWith(`${root}${path.sep}`)) throw new Error(`Unexpected path: ${directory}`);
  await rmdir(directory);
  removed += 1;
}

await clean(root);
console.log(`Removed ${removed} empty directories below ${root}.`);
