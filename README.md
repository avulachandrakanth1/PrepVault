# PrepVault

Interview preparation in one place: notes, practice and progress.

![Notes on a desktop screen](.github/screenshots/desktop.png)

<img src=".github/screenshots/mobile.png" alt="Notes on a phone, while the server starts" width="260" />

**Status:** the foundation is in place (micro frontends, services, tests and CI/CD). Features are being added one at a time.

## Architecture

```
Browser ── shell (host) ── loads at runtime ── notes | practice | tracker (remotes)
   │
Cloudflare Pages ── static files, and a proxy for /api
   │
gateway (Render) ── signed 60-second token ── notes-service | practice-service (Render)
   │                                                     │
   └────────── Neon PostgreSQL: one schema and one login per service ──────────┘
```

- **Frontend:** Angular, Angular Material, Native Federation
- **Backend:** Node.js, Express, Zod, Prisma
- **Tooling:** Nx, Vitest, Supertest, Playwright, GitHub Actions

| Folder                                              | Contents         |
| --------------------------------------------------- | ---------------- |
| `apps/shell`, `notes`, `practice`, `tracker`        | Micro frontends  |
| `apps/gateway`, `notes-service`, `practice-service` | Services         |
| `apps/e2e`                                          | Browser tests    |
| `libs/web`, `libs/server`, `libs/shared`            | Shared code      |
| `functions/api`                                     | Cloudflare proxy |

## Run it locally

You need Node 22.22.3 or newer (or 24.15+) and Docker.

```bash
npm install
npm run setup:local   # creates .env files, starts PostgreSQL on port 5433
npm run dev           # open http://localhost:4200
```

## Checks

```bash
npm run lint
npm test
npm run test:api                  # needs the local database
npx playwright install chromium   # once
npm run e2e                       # stop "npm run dev" first
```
