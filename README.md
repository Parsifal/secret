# Secret

Generate an unpadded Base64URL secret with Node.js 26. No runtime dependencies.

```sh
APP_SECRET="$(node index.ts)"
```

The CLI accepts no arguments and prints one 64-character secret. Keep it out of logs and source control.

```ts
import { secret } from "./index.ts";

secret();   // 48 random bytes, 64 characters
secret(32); // 32 random bytes, 43 characters
```

`secret(bytes)` accepts 1–4096 whole **bytes** and throws a `RangeError` otherwise.
The [PostgreSQL version](https://github.com/Parsifal/secret-postgresql) takes **characters**.

Run `node --test` or `npm ci && npm test` to include type checking.
