# Secret

Generate an unpadded Base64URL secret with Node.js 26. No runtime dependencies.

```sh
APP_SECRET="$(node index.ts)" || exit 1
export APP_SECRET
```

In a shell script, check the exit status before exporting the value. The CLI accepts no arguments and prints one 64-character secret. Keep it out of logs and source control.

```ts
import { secret } from "./index.ts";

secret();   // 48 random bytes, 64 characters
secret(24); // 24 random bytes, 32 characters
secret(32); // 32 random bytes, 43 characters
```

`secret(bytes)` accepts 1–4096 whole **bytes** and throws a `RangeError` otherwise.
The output has `Math.ceil(bytes * 4 / 3)` characters. For a 32-character field, use `secret(24)` here
and `secret(32)` in the [PostgreSQL version](https://github.com/Parsifal/secret-postgresql).

Run `node --test` or `npm ci && npm test` to include type checking.
