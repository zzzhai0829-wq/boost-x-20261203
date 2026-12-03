// Entry program for make.fun's "Boost make.fun's newest posts on X" bounty
// (boost-x-daily-20261203-0800, Node 22, standard library only).
//
// The entry itself is the posts on X: four posts from one public account,
// each quoting or directly replying to a different one of @makefunai's newest
// posts, each carrying make.fun (or @makefunai) and the entrant's play code.
// This program only hands the list over: it reads POSTS.json from the
// repository, checks it really is a list of 1-4 X status addresses, and
// writes the same bytes to /output/POSTS.json. It runs twice in grading and
// must exit 0 with identical output both times, so it writes bytes, not a
// re-serialised object, and never touches the network or the clock.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const sourcePath = join(BOT_DIR, 'POSTS.json');
const raw = readFileSync(sourcePath, 'utf8');

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch {
  console.error(`POSTS.json is not valid JSON: ${sourcePath}`);
  process.exit(1);
}

if (
  typeof parsed !== 'object' ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  console.error('POSTS.json must be an object shaped {"posts": [...]}');
  process.exit(1);
}

const posts = (parsed as { posts: unknown[] }).posts;
const statusUrl = /^https:\/\/(x\.com|twitter\.com|mobile\.twitter\.com|www\.twitter\.com)\/[A-Za-z0-9_]+\/status\/[0-9]+$/;
if (posts.length < 1 || posts.length > 4) {
  console.error(`POSTS.json must name 1 to 4 posts, got ${posts.length}`);
  process.exit(1);
}
for (const post of posts) {
  if (typeof post !== 'string' || !statusUrl.test(post)) {
    console.error(`Not an X status address: ${String(post)}`);
    process.exit(1);
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, 'POSTS.json'), raw, 'utf8');
console.log(`Wrote ${posts.length} post address(es) to ${join(OUTPUT_DIR, 'POSTS.json')}`);
