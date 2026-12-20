# Relay · Incident response

**Next.js · React · Node.js · PostgreSQL**

Create and revise incoming incidents, set priorities and remove mistaken reports before investigation. Assign the team, record findings, resolve and reopen cases.

[Open application ↗](https://fernando-bravox.github.io/fernando-bravox/relay.html) · [Portfolio](https://fernando-bravox.github.io/fernando-bravox/)

![Relay application](preview.jpg)

## Workflow

Assign a team, record findings, resolve incidents and reopen a case if the issue returns. The interface starts in English. Choose ES for Spanish or EN to switch back. The browser remembers your selection.

Download [index.html](https://github.com/fernando-bravox/relay-incident-response/raw/refs/heads/main/index.html) and open it locally in a desktop browser. The standalone application saves changes in browser storage and uses fictional data. The API edition runs separately.

## Server edition

Use Node.js 24. Run the following from this repository.

```sh
npm ci
npm test
npm run build
npm start -- -H 127.0.0.1
```

Open http://127.0.0.1:3000. Run `npm run offline` to regenerate the standalone file. The default server uses embedded PostgreSQL via PGlite in memory. Set DATABASE_URL to a dedicated PostgreSQL instance for persistence.

POST JSON to /api/workspace using `{"school":"oak"}` to load a workspace. Reuse the visitor cookie and add an action with the current version to submit an update. See [examples](tests/domain.mjs) and [database transactions](app/store.js). Concurrent updates are serialized by workspace. Anonymous demo cookies are unsuitable for production authorization.
