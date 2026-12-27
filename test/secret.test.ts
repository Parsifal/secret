import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { closeSync, openSync } from "node:fs";
import { test } from "node:test";

import { secret } from "../index.ts";

function run(args: string[], stdout: "pipe" | number = "pipe") {
  return spawnSync(process.execPath, args, {
    cwd: new URL("../", import.meta.url),
    encoding: "utf8",
    stdio: ["ignore", stdout, "pipe"],
  });
}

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
  for (const bytes of [-1, 0, 1.5, 4097, Infinity, NaN, -Infinity]) {
    assert.throws(() => secret(bytes), RangeError);
  }
});

test("importing the module produces no output", () => {
  const result = run(["-e", 'import "./index.ts"']);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, "");
  assert.equal(result.stderr, "");
});

test("running the script prints one 64-character secret and a newline", () => {
  const result = run(["index.ts"]);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, "");
  assert.match(result.stdout, /^[A-Za-z0-9_-]{64}\n$/);
});

test("the CLI fails if stdout cannot be written", () => {
  const readOnly = openSync(import.meta.filename, "r");
  try {
    const result = run(["index.ts"], readOnly);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /write/i);
  } finally {
    closeSync(readOnly);
  }
});

test("unexpected arguments fail without printing a default secret", () => {
  const result = run(["index.ts", "32"]);
  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /usage/i);
});
