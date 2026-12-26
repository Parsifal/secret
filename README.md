# Secret

[![CI](https://github.com/Parsifal/secret/actions/workflows/ci.yml/badge.svg)](https://github.com/Parsifal/secret/actions/workflows/ci.yml)
[![Node.js 26+](https://img.shields.io/badge/Node.js-26%2B-417E38)](https://nodejs.org/en/download)
[![MIT License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

Generate a **64-character password or application secret** with one command.
Secret uses [Node.js crypto](https://nodejs.org/api/crypto.html#cryptorandombytessize-callback)
to generate 48 random bytes and encodes them as unpadded Base64URL.

## Quick start

With Node.js 26+ installed, run the script directly. No package installation is needed.

```sh
git clone https://github.com/Parsifal/secret.git
cd secret
node index.ts
```

Each run prints one secret. To capture it without printing it, use
`APP_SECRET="$(node index.ts)"`. On macOS, copy it only if generation succeeds.

```sh
(value="$(node index.ts)" && printf '%s' "$value" | pbcopy)
```

## TypeScript

To choose the size, import `secret` from a file in the repository root.
Importing the module produces no output.

```ts
import { secret } from "./index.ts";

const password = secret(); // 48 bytes → 64 characters
const token = secret(32); // 32 bytes → 43 characters
```

The argument counts **bytes** and must be an integer from 1 to 4096.
Invalid values throw a `RangeError`. If you used `secret(64)` in v1 for a
64-character password, use `secret()` in v2.

Base64URL uses letters, digits, `-` and `_`. Individual passwords may omit
some character classes. Keep generated secrets out of logs and version control.

## Development

Use [pnpm](https://pnpm.io/installation) to run the same checks as CI with the versions in `.nvmrc` and `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm test
```

This checks TypeScript types and runs the tests. To run just the tests
without installing dependencies, use `node --test`.

## License

[MIT](LICENSE) © Parsifal
