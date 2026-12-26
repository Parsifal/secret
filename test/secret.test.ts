import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { closeSync, openSync } from "node:fs";
import { test } from "node:test";
import { secret } from "../index.ts";

const options = {
  cwd: new URL("../", import.meta.url),
  encoding: "utf8",
} as const;

test("secret() defaults to 48 bytes encoded as 64 characters", () => {
  assert.match(secret(), /^[A-Za-z0-9_-]{64}$/);
});

test("output is canonical unpadded Base64URL for the requested byte count", () => {
  for (const bytes of [1, 2, 3, 16, 32, 48, 64, 4096]) {
    const encoded = secret(bytes);
    const decoded = Buffer.from(encoded, "base64url");
    assert.equal(decoded.length, bytes);
    assert.equal(decoded.toString("base64url"), encoded);
  }
});

test("each call generates fresh bytes", () => {
  assert.notEqual(secret(), secret());
});

test("invalid byte counts throw a RangeError", () => {
  for (const bytes of [-1, 0, 1.5, 4097, Infinity, NaN]) {
    assert.throws(() => secret(bytes), RangeError);
  }
});

test("importing the module produces no output", () => {
  const result = spawnSync(
    process.execPath,
    ["-e", 'import "./index.ts"'],
    options,
  );
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, "");
  assert.equal(result.stderr, "");
});

test("running the script prints one 64-character secret and a newline", () => {
  const result = spawnSync(process.execPath, ["index.ts"], options);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, "");
  assert.match(result.stdout, /^[A-Za-z0-9_-]{64}\n$/);
});

test("the CLI fails if stdout cannot be written", () => {
  const readOnly = openSync(import.meta.filename, "r");
  try {
    const result = spawnSync(process.execPath, ["index.ts"], {
      ...options,
      stdio: ["ignore", readOnly, "pipe"],
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /write/i);
  } finally {
    closeSync(readOnly);
  }
});
