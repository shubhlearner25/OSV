# OSV → Slack Integration (Standalone)

Scan a `package.json` for newly added or updated npm dependencies using the OSV API, and send results to a Slack DM. Designed to be modular, configurable, and interview‑friendly.

---

## Quick Start

1) **Download deps**
```bash
npm install
```

2) **Create `.env`**
```bash
cp .env.example .env
# fill SLACK_BOT_TOKEN and SLACK_USER_ID
```

3) **Run**
```bash
npm start
```

4) **Demo**
- Edit the target `package.json` (default: `./package.json`).
- Add or change a dependency version (e.g. "lodash": "4.17.15").
- Wait for the next poll (default 30s). You’ll receive a DM with the scan result.

---

## Config

Environment variables:

- `SLACK_BOT_TOKEN` (**required**): From your Slack App (Bot token).
- `SLACK_USER_ID`  (**required**): Slack member ID to DM.
- `PACKAGE_FILE_PATH` (default `./package.json`): Path to file to monitor.
- `OSV_API_URL` (default `https://api.osv.dev/v1/query`)
- `POLL_INTERVAL` (default `30000` ms)
- `STATE_FILE_PATH` (default `.osv-state.json`): Persists last-seen deps so only new/updated are scanned.

> The app compares current dependencies (including `devDependencies`) to the last-seen state and only scans packages that are new or whose version changed.

---

## Slack Setup (1–2 min)

1. Go to Slack API → Create App → **From scratch**.
2. Add **OAuth scopes** for the Bot: `chat:write`, `users:read`, `im:write`, `conversations.open`.
3. Install the app to your workspace → copy **Bot User OAuth Token** → set `SLACK_BOT_TOKEN`.
4. Find your **User ID**: open your Slack profile → `More` → `Copy member ID` (or via API) → set `SLACK_USER_ID`.

---

## Architecture

- `src/config/index.js` – Loads env vars and exports a typed config.
- `src/services/osvService.js` – Talks to OSV; extracts vulnerabilities & (optional) fixed versions.
- `src/services/slackService.js` – Opens a DM channel and posts messages.
- `src/utils/stateStore.js` – Persists the last-seen dependencies to disk.
- `src/utils/poller.js` – Polls `package.json`, diffs deps, orchestrates scans + DM.
- `src/index.js` – Wires everything and starts the poller.

All modules are decoupled and testable.

---

## Example Slack Messages

**No vulnerabilities**
```
✅ lodash@4.17.21 is free from vulnerabilities.
Scanned at: 2025-08-13T10:30:00.000Z
```

**With vulnerabilities**
```
⚠️  Vulnerabilities in lodash@4.17.15
• OSV-2021-1234 — Prototype pollution (fixed in 4.17.21)
• GHSA-xxxx-yyyy-zzzz — Memory issue
Scanned at: 2025-08-13T10:32:10.000Z
```

---

## Tests
```bash
npm test
```

---

## Notes
- Uses simple polling (not FS events) to match the assignment requirement.
- Scans **only** new/updated packages since the last poll.
- Reads both `dependencies` and `devDependencies`.
- Minimal external deps; easy to extend with other notifiers (email, Teams, etc.).