import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { closeSync, openSync } from "node:fs";
import { test } from "node:test";

import { secret } from "../index.ts";

function run(args: string[], status = 0, output: "pipe" | number = "pipe") {
  const { status: exit, stdout, stderr } = spawnSync(process.execPath, args, {
    cwd: new URL("../", import.meta.url),
    encoding: "utf8",
    stdio: ["ignore", output, "pipe"],
  });
  assert.equal(exit, status, stderr);
  if (!status) assert.equal(stderr, "");
  return { stdout, stderr };
}

test("the default is a fresh 64-character secret", () => {
  const token = secret();
  assert.match(token, /^[A-Za-z0-9_-]{64}$/);
  assert.notEqual(token, secret());
});

test("output is canonical unpadded Base64URL for the requested byte count", () => {
  for (const bytes of [1, 2, 3, 16, 24, 32, 48, 64, 4096]) {
    const encoded = secret(bytes);
    assert.equal(encoded.length, Math.ceil(bytes * 4 / 3));
    const decoded = Buffer.from(encoded, "base64url");
    assert.equal(decoded.length, bytes);
    assert.equal(decoded.toString("base64url"), encoded);
  }
});

test("invalid byte counts throw a RangeError", () => {
  for (const bytes of [-1, 0, 1.5, 4097, Infinity, NaN, -Infinity]) {
    assert.throws(() => secret(bytes), RangeError);
  }
});

test("importing the module produces no output", () => {
  assert.equal(run(["-e", 'import "./index.ts"']).stdout, "");
});

test("the CLI prints one secret and a newline", () => {
  assert.match(run(["index.ts"]).stdout, /^[A-Za-z0-9_-]{64}\n$/);
});

test("the CLI fails if stdout cannot be written", (t) => {
  const readOnly = openSync(import.meta.filename, "r");
  t.after(() => closeSync(readOnly));
  assert.match(run(["index.ts"], 1, readOnly).stderr, /write/i);
});

test("unexpected arguments fail without printing a secret", () => {
  const { stdout, stderr } = run(["index.ts", "32"], 1);
  assert.equal(stdout, "");
  assert.match(stderr, /usage/i);
});
