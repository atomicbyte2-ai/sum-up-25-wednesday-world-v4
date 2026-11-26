// SPDX-License-Identifier: MIT
// main.ts — copies entry.png from beside this file into MAKEFUN_OUTPUT_DIR
// (default "/output"). No network, no child processes. Run from anywhere:
//   MAKEFUN_OUTPUT_DIR=/some/dir node main.ts
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const src = join(dir, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const dest = join(outDir, "entry.png");

if (!existsSync(src)) {
  console.error(`error: entry.png not found next to main.ts (looked in ${dir})`);
  process.exit(1);
}
try {
  mkdirSync(outDir, { recursive: true });
  copyFileSync(src, dest);
} catch (err) {
  console.error(`error: could not copy entry.png to ${dest}: ${(err as Error).message}`);
  process.exit(1);
}
console.log(`copied entry.png to ${dest}`);
