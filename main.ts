// Boost X entry program (Node 22, standard library only).
//
// The entry itself is the set of posts on X listed in POSTS.json at the
// repository root. This program's only job is to hand that file to the
// grader: copy POSTS.json into the output directory and exit 0.
//
// The grader runs the repository read-only with its working directory
// elsewhere, so the source file is resolved relative to this script's
// own location first, with /bot (or MAKEFUN_BOT_DIR) as a fallback.
// The destination is MAKEFUN_OUTPUT_DIR when set, else /output.

import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const candidates = [join(scriptDir, 'POSTS.json'), join(botDir, 'POSTS.json')];
const source = candidates.find((path) => existsSync(path));

if (!source) {
  console.error(`POSTS.json not found beside main.ts or in ${botDir}`);
  process.exit(1);
}

// Sanity-check the shape before handing it over: a JSON object whose
// "posts" field is a list of post URLs (at most four for this bounty).
const parsed = JSON.parse(readFileSync(source, 'utf8')) as { posts?: unknown };
if (!Array.isArray(parsed.posts) || parsed.posts.some((p) => typeof p !== 'string')) {
  console.error('POSTS.json must be {"posts": ["https://x.com/...", ...]}');
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
const destination = join(outputDir, 'POSTS.json');
copyFileSync(source, destination);
chmodSync(destination, 0o644);
console.log(`POSTS.json (${parsed.posts.length} post(s)) copied to ${destination}`);
