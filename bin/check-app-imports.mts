#!/usr/bin/env -S npx tsx
import { promises as fs } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const bannedImports = ["@lightski/database"];
const allowedFiles = [path.normalize("apps/react-router/app/utils/db.server.ts")];

async function checkFile(file: string): Promise<boolean> {
  const normalized = path.normalize(file);
  if (allowedFiles.some((allowed) => normalized.endsWith(allowed))) {
    return false;
  }
  let content: string;
  try {
    content = await fs.readFile(file, "utf8");
  } catch {
    return false;
  }
  for (const banned of bannedImports) {
    const regex = new RegExp(`from\\s+['"]${banned}['"]`);
    if (regex.test(content)) {
      console.error(`Disallowed import found in ${file}: ${banned}`);
      return true;
    }
  }
  return false;
}

async function main() {
  const results = await Promise.all(process.argv.slice(2).map(checkFile));
  if (results.some(Boolean)) {
    process.exit(1);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
