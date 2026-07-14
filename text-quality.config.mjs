import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const SOURCE_ROOT = path.resolve("src");
const SOURCE_EXTENSIONS = new Set([".js", ".jsx", ".css"]);
const MOJIBAKE_PATTERN =
  /(?:Ã[^\p{L}\s]|Â[^\p{L}\s]|Ä[^\p{L}\s]|Æ[^\p{L}\s]|áº|á»|ï¿½|�)/u;
const UNACCENTED_VIETNAMESE_PATTERN =
  /\b(?:Dang nhap|Dang ky|Tiep tuc|Dia chi|Mat khau|Quen mat khau|noi bo)\b/i;
const STRING_LITERAL_PATTERN = /(["'])(?:\\.|(?!\1)[^\\\r\n])*\1/g;

async function collectFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const target = path.join(directory, entry.name);
      if (entry.isDirectory()) return collectFiles(target);
      return SOURCE_EXTENSIONS.has(path.extname(entry.name)) ? [target] : [];
    }),
  );
  return nested.flat();
}

const findings = [];
for (const file of await collectFiles(SOURCE_ROOT)) {
  if (file.endsWith(`${path.sep}textNormalization.js`)) continue;
  const lines = (await readFile(file, "utf8")).split(/\r?\n/);
  lines.forEach((line, index) => {
    if (MOJIBAKE_PATTERN.test(line))
      findings.push(`${file}:${index + 1} mojibake`);
    if (UNACCENTED_VIETNAMESE_PATTERN.test(line))
      findings.push(`${file}:${index + 1} Vietnamese without diacritics`);
    const hasQuestionMarkPlaceholder = [
      ...line.matchAll(STRING_LITERAL_PATTERN),
    ].some(([literal]) => literal.includes("??"));
    if (hasQuestionMarkPlaceholder)
      findings.push(`${file}:${index + 1} literal contains ??`);
  });
}

if (findings.length) {
  console.error(findings.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Text quality check passed.");
}
