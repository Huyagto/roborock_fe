import fs from "node:fs/promises";
import path from "node:path";

export default async function cleanupAuthSessions() {
  await fs.rm(path.resolve("test-results/.auth-sessions"), { recursive: true, force: true });
}
