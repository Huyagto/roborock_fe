import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(__dirname, "..");
const sourceRoot = path.join(frontendRoot, "src");
const outputDir = path.join(frontendRoot, "public", "migrated-builder-assets");
const manifestPath = path.join(frontendRoot, "public", "migrated-builder-assets.manifest.json");
const sourceMapPath = path.join(frontendRoot, "public", "migrated-builder-assets.sources.json");

const builderUrlPattern = /https:\/\/api\.builder\.io[^"'\s)]+/g;
const sourceExtensions = new Set([".js", ".jsx", ".css", ".module.css"]);

async function readJsonIfExists(filePath, fallback) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

async function fileExists(filePath) {
  try {
    await stat(filePath);
    return true;
  } catch {
    return false;
  }
}

async function listFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "react-bits") return [];
        return listFiles(fullPath);
      }

      return sourceExtensions.has(path.extname(entry.name)) ? [fullPath] : [];
    }),
  );

  return files.flat();
}

function extensionFromContentType(contentType) {
  if (contentType.includes("jpeg")) return ".jpg";
  if (contentType.includes("png")) return ".png";
  if (contentType.includes("webp")) return ".webp";
  if (contentType.includes("gif")) return ".gif";
  if (contentType.includes("svg")) return ".svg";
  return ".jpg";
}

function assetNameFromUrl(url, extension) {
  const parsed = new URL(url);
  const width = parsed.searchParams.get("width");
  const parts = parsed.pathname.split("/").filter(Boolean);
  const id = parts.at(-1) || createHash("sha1").update(url).digest("hex");
  return `${id}${width ? `-w${width}` : ""}${extension}`;
}

async function collectBuilderUrls() {
  const files = await listFiles(sourceRoot);
  const sourcesByUrl = new Map();

  for (const file of files) {
    const text = await readFile(file, "utf8");
    const relativePath = path.relative(frontendRoot, file).replaceAll(path.sep, "/");
    const lines = text.split(/\r?\n/);

    lines.forEach((line, index) => {
      for (const match of line.matchAll(builderUrlPattern)) {
        const url = match[0];
        const sources = sourcesByUrl.get(url) ?? [];
        sources.push({ file: relativePath, line: index + 1 });
        sourcesByUrl.set(url, sources);
      }
    });
  }

  return sourcesByUrl;
}

async function download(url, existing = {}) {
  const knownPublicPath = existing.publicPath;
  if (knownPublicPath) {
    const knownFilePath = path.join(frontendRoot, "public", knownPublicPath.replace(/^\//, ""));
    if (await fileExists(knownFilePath)) {
      return existing;
    }
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Download failed ${response.status} ${response.statusText}`);
  }

  const contentType = response.headers.get("content-type") ?? "";
  const extension = extensionFromContentType(contentType);
  const fileName = assetNameFromUrl(url, extension);
  const localPath = path.join(outputDir, fileName);
  const buffer = Buffer.from(await response.arrayBuffer());

  await writeFile(localPath, buffer);

  return {
    publicPath: `/migrated-builder-assets/${fileName}`,
    fileName,
    contentType,
    size: buffer.length,
  };
}

async function save(manifest, sourceMap) {
  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  await writeFile(sourceMapPath, `${JSON.stringify(sourceMap, null, 2)}\n`);
}

async function main() {
  await mkdir(outputDir, { recursive: true });

  const sourcesByUrl = await collectBuilderUrls();
  const urls = [...sourcesByUrl.keys()].sort();
  const manifest = await readJsonIfExists(manifestPath, {});
  const sourceMap = await readJsonIfExists(sourceMapPath, {});

  console.log(`Found ${urls.length} Builder.io media URLs`);

  for (let index = 0; index < urls.length; index += 1) {
    const url = urls[index];
    sourceMap[url] = sourcesByUrl.get(url);

    try {
      manifest[url] = await download(url, manifest[url]);
      console.log(`[${index + 1}/${urls.length}] ${manifest[url].publicPath}`);
    } catch (error) {
      manifest[url] = { ...(manifest[url] ?? {}), error: error.message };
      console.error(`[${index + 1}/${urls.length}] failed ${url}: ${error.message}`);
    }

    await save(manifest, sourceMap);
  }

  const downloaded = Object.values(manifest).filter((item) => item.publicPath && !item.error).length;
  const failed = Object.values(manifest).filter((item) => item.error).length;

  console.log(`Done. Downloaded ${downloaded}/${urls.length}. Failed ${failed}.`);
  console.log(`Manifest: ${path.relative(frontendRoot, manifestPath)}`);
  console.log(`Sources: ${path.relative(frontendRoot, sourceMapPath)}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
