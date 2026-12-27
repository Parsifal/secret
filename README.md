# Secret

Print one 64-character URL-safe secret with Node.js 26. No install step.

```sh
node index.ts
```

The CLI takes no arguments. To capture the value without printing it, use
`APP_SECRET="$(node index.ts)"`. Keep secrets out of logs and source control.

## TypeScript

```ts
import { secret } from "./index.ts";

const key = secret();     // 48 bytes → 64 characters
const token = secret(32); // 32 bytes → 43 characters
```

`secret(bytes)` accepts 1–4096 whole **bytes**. Other values throw a
`RangeError`. It calls `node:crypto` and returns unpadded Base64URL.
For a length in **characters** inside PostgreSQL, see
[secret-postgresql](https://github.com/Parsifal/secret-postgresql).

Run `node --test` for the tests or `pnpm install --frozen-lockfile && pnpm test`
to include type checking.
