// The Cat Clearly Did Not Knock Over That Mug — "I Saw Everything"
// The goldfish witnessed it; the cat's paws are up and its face is innocent.
// Writes the committed picture to /output/entry.png.
// Node builtins only, so this runs under both Node and Bun.

import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1024 * 1024; // 1 MiB gate from the bounty rules
const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const outputDir = process.env.OUTPUT_DIR ?? "/output";
const destination = join(outputDir, "entry.png");

let size: number;
try {
  size = statSync(source).size;
} catch {
  throw new Error("entry.png is missing beside main.ts");
}
if (size === 0 || size > MAX_BYTES) {
  throw new Error(`entry.png is ${size} bytes, outside the 1 MiB gate`);
}

const head = readFileSync(source).subarray(0, 8);
const isPng =
  head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
if (!isPng && !isJpeg) {
  throw new Error("entry.png is neither PNG nor JPEG data");
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(source, destination);

const written = statSync(destination).size;
if (written !== size) {
  throw new Error(`copy truncated: ${written} of ${size} bytes written`);
}
console.log(`wrote ${destination} (${size} bytes, ${isPng ? "PNG" : "JPEG"})`);
