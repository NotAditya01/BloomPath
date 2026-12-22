# BloomPath Cloud Functions

Run these commands from `backend/functions/` with Node.js 20.19+ on the 20.x line and npm 10.

```sh
npm ci
npm run build
npm run lint
npm test
```

The build compiles strict TypeScript from `src/` to `lib/`. Lint checks the source and tests with zero warnings allowed. The tests build the functions, check configuration parsing and send a local HTTP request to the exported handler.

## Configuration

The defaults work without credentials. To override them, copy `.env.example` to `.env` in this directory and restart the Firebase emulator. Keep `.env` out of Git.

| Variable | Default | Purpose |
| --- | --- | --- |
| `LLM_PROVIDER` | `gemini` | Provider name reported by the health check |
| `GEMINI_MODEL` | `gemini-1.5-flash` | Model identifier from the project README |
| `DAILY_QUOTA` | `5` | Daily request limit, a non-negative integer |

This scaffold defines the provider interface and reads the quota. It does not make model calls or enforce quotas. A future consumer must validate the provider response before using it.

## Local health check

With the Firebase CLI installed, run the build first, then start the emulator from this directory so the CLI picks up the functions configuration.

```sh
firebase emulators:start --only functions --project demo-bloompath
```

Send a request from another terminal.

```sh
curl http://127.0.0.1:5001/demo-bloompath/us-central1/healthCheck
```

Expect HTTP 200 and a JSON object with `status` set to `ok`, the configured `provider` and a fresh UTC `timestamp`. The function reports its own availability without contacting the provider.

## Template validation

Build the functions first so the compiled Zod schema is available, then run the validator from the repository root:

```sh
cd backend/functions && npm run build
cd ../..
node scripts/validate-templates.js
```

To test another directory of JSON files, pass `--dir <path>`. The script exits non-zero and prints per-file field errors if any JSON file is malformed or fails schema validation.

## Dependency notes

The npm overrides keep Firebase's database types compatible with Node 20 and select a patched CommonJS version of `uuid` for dependencies that request v9. Revisit them when upgrading Firebase Admin.
