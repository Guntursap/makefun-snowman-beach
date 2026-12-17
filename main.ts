// Snowman on His First Beach Job: The Melting Ice Cream Seller
// Writes the entry picture (1024x1024 PNG) to $MAKEFUN_OUTPUT_DIR/entry.png
// (default /output/entry.png). Node 22, no dependencies.
import { closeSync, copyFileSync, mkdirSync, openSync, readSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Validate the source picture before copying it out: it must be a real PNG
// (8-byte signature) whose IHDR declares exactly 1024x1024 pixels, as the
// bounty requires. Failing loudly here beats silently shipping a wrong-size
// or corrupt entry that would only be rejected at judging time.
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;

function validateEntryPng(path: string): void {
  // Signature (8) + IHDR length (4) + "IHDR" (4) + width (4) + height (4).
  const header = Buffer.alloc(24);
  const fd = openSync(path, "r");
  let bytesRead: number;
  try {
    bytesRead = readSync(fd, header, 0, header.length, 0);
  } finally {
    closeSync(fd);
  }
  if (bytesRead < header.length) {
    throw new Error(
      `entry.png is truncated: only ${bytesRead} byte(s), expected a PNG header of at least ${header.length} bytes`,
    );
  }
  if (!header.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error(
      `entry.png is not a PNG: bad signature ${header.subarray(0, 8).toString("hex")}, expected ${PNG_SIGNATURE.toString("hex")}`,
    );
  }
  const chunkType = header.subarray(12, 16).toString("ascii");
  if (chunkType !== "IHDR") {
    throw new Error(`entry.png is malformed: first chunk is "${chunkType}", expected "IHDR"`);
  }
  const width = header.readUInt32BE(16);
  const height = header.readUInt32BE(20);
  if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
    throw new Error(
      `entry.png has wrong dimensions ${width}x${height}, expected ${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}`,
    );
  }
}

validateEntryPng(src);
mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "entry.png");
copyFileSync(src, dest);
console.log(`Wrote ${dest} (${EXPECTED_WIDTH}x${EXPECTED_HEIGHT} PNG validated)`);
