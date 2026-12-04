import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const sourcePath = join(botDir, "POSTS.json");
const targetPath = join(outputDir, "POSTS.json");

let raw: Buffer;
try {
  raw = readFileSync(sourcePath);
} catch {
  console.error(`Cannot read POSTS.json from ${sourcePath}`);
  process.exit(1);
}

let data: unknown;
try {
  data = JSON.parse(raw.toString("utf8"));
} catch {
  console.error("POSTS.json is not valid JSON");
  process.exit(1);
}

if (typeof data !== "object" || data === null || !("posts" in data)) {
  console.error("POSTS.json must be an object with a posts field");
  process.exit(1);
}

const posts = (data as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error("posts must be an array containing between 1 and 4 URLs");
  process.exit(1);
}

const statusUrl = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
for (const entry of posts) {
  if (typeof entry !== "string" || !statusUrl.test(entry)) {
    console.error(
      `Invalid X status URL (expected https://x.com/<handle>/status/<digits>): ${String(entry)}`,
    );
    process.exit(1);
  }
}

if (new Set(posts).size !== posts.length) {
  console.error("posts must not contain duplicate URLs");
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(targetPath, raw);
