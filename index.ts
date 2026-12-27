import { randomBytes } from "node:crypto";

const MAX_BYTES = 4096;

/** Encode random bytes as unpadded Base64URL. The default produces 64 characters. */
export function secret(bytes = 48): string {
  if (!Number.isInteger(bytes) || bytes < 1 || bytes > MAX_BYTES) {
    throw new RangeError(`Expected an integer from 1 to ${MAX_BYTES} bytes.`);
  }

  return randomBytes(bytes).toString("base64url");
}

if (import.meta.main) {
  if (process.argv.length > 2) {
    console.error("Usage: node index.ts");
    process.exit(1);
  }

  process.stdout.once("error", () => {
    console.error("Failed to write to stdout.");
    process.exitCode = 1;
  });
  process.stdout.write(secret() + "\n");
}
