import { randomBytes } from "node:crypto";

/** Encode random bytes as unpadded Base64URL. The default produces 64 characters. */
export function secret(bytes = 48): string {
  if (!Number.isSafeInteger(bytes) || bytes < 1 || bytes > 4096) {
    throw new RangeError("Expected an integer from 1 to 4096 bytes.");
  }

  return randomBytes(bytes).toString("base64url");
}

if (import.meta.main) {
  process.stdout.once("error", () => {
    console.error("Failed to write to stdout.");
    process.exitCode = 1;
  });
  process.stdout.write(secret() + "\n");
}
