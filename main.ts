// Snowman on His First Beach Job: The Melting Ice Cream Seller
// Writes the entry picture (1024x1024 PNG) to $MAKEFUN_OUTPUT_DIR/entry.png
// (default /output/entry.png). Node 22, no dependencies.
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "entry.png");
copyFileSync(join(here, "entry.png"), dest);
console.log(`Wrote ${dest}`);
