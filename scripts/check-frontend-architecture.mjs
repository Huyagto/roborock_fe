import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("src");
const sourceExtensions = new Set([".js", ".jsx", ".ts", ".tsx"]);
const errors = [];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  if (!entries.length) errors.push(`${path.relative(root, directory)}: empty directory`);

  for (const entry of entries) {
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (/[A-Z]/.test(entry.name)) errors.push(`${path.relative(root, absolutePath)}: directory must use kebab-case`);
      await walk(absolutePath);
      continue;
    }
    if (!sourceExtensions.has(path.extname(entry.name))) continue;
    await inspectSource(absolutePath);
  }
}

async function inspectSource(absolutePath) {
  const relativePath = path.relative(root, absolutePath).replaceAll("\\", "/");
  const source = await readFile(absolutePath, "utf8");

  if (/\/(index)\.(js|jsx|ts|tsx)$/.test(`/${relativePath}`)) {
    errors.push(`${relativePath}: barrel index files are not allowed`);
  }
  if (relativePath.startsWith("shared/") && /from\s+["']@\/(features|app)\//.test(source)) {
    errors.push(`${relativePath}: shared cannot depend on app or features`);
  }
  if (relativePath.includes("/model/") && /from\s+["'](react|lucide-react|@\/shared\/ui)/.test(source)) {
    errors.push(`${relativePath}: pure model cannot depend on React, icons, or UI`);
  }
  if (relativePath.startsWith("features/system-admin/") && /from\s+["']@\/features\/workbench\//.test(source)) {
    errors.push(`${relativePath}: system-admin cannot depend on workbench internals`);
  }
}

await walk(root);

const forbiddenDirectories = [
  "features/customer/api",
  "features/workbench/hooks",
  "features/workbench/utils",
  "features/workbench/view-models",
  "features/workbench/views",
];
for (const directory of forbiddenDirectories) {
  try {
    await readdir(path.join(root, directory));
    errors.push(`${directory}: legacy directory must be removed`);
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
  }
}

if (errors.length) {
  console.error("Frontend architecture check failed:\n");
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}

console.log("Frontend architecture check passed.");
