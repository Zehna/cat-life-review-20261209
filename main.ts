import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_LENGTH = 199;
const CAT_REVIEW: string =
  "I watched you trade sunbeams for a job title, downgrade my wet food for rent, and text someone who ignores you better than I do.";

function validateReviewLine(line: string): string {
  const trimmed: string = line.trim();
  if (trimmed.length === 0) {
    throw new Error("Entry must not be empty or whitespace only.");
  }
  if (trimmed !== line || /\s{2,}/.test(trimmed)) {
    throw new Error("Entry must not contain leading/trailing or repeated whitespace.");
  }
  if (/[\r\n\u0000-\u001f\u007f]/.test(trimmed)) {
    throw new Error("Entry must be a single line without control characters.");
  }
  if (/^["'“”‘’]|["'“”‘’]$/.test(trimmed)) {
    throw new Error("Entry must not be wrapped in outer quotation marks.");
  }

  const charCount: number = Array.from(trimmed).length;
  const byteCount: number = Buffer.byteLength(trimmed, "utf8");
  if (charCount < 1 || charCount > MAX_LENGTH || byteCount > MAX_LENGTH) {
    throw new Error(`Entry exceeds 1..${MAX_LENGTH} limit (chars=${charCount}, bytes=${byteCount}).`);
  }
  return trimmed;
}

function writeEntry(): void {
  try {
    const validated: string = validateReviewLine(CAT_REVIEW);
    const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR || "/output";
    const outputPath: string = join(outputDir, "entry.txt");
    mkdirSync(outputDir, { recursive: true });
    writeFileSync(outputPath, validated, { encoding: "utf8", mode: 0o644 });
    chmodSync(outputPath, 0o644);

    const written: Buffer = readFileSync(outputPath);
    const expected: Buffer = Buffer.from(validated, "utf8");
    if (!written.equals(expected)) {
      throw new Error(`Deterministic write check failed: expected ${expected.length} bytes, got ${written.length}.`);
    }
  } catch (err: unknown) {
    const message: string = err instanceof Error ? err.message : String(err);
    process.stderr.write(`[cat-life-review] validation failed: ${message}\n`);
    process.exit(1);
  }
}

writeEntry();
