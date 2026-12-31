# PrepVault

Interview preparation in one place: notes, practice and progress.

![Notes on a desktop screen](.github/screenshots/desktop.png)

<img src=".github/screenshots/mobile.png" alt="Notes on a phone, while the server starts" width="260" />

**Status:** the foundation is in place. Login is next.

## Architecture

```
Browser ── shell ── loads at runtime ── notes
   │
Cloudflare Pages ── website files, and a proxy for /api
   │
gateway (Render) ── Neon PostgreSQL
```

The practice and tracker apps, and more services, will be added later.

- **Frontend:** Angular, Angular Material, Native Federation
- **Backend:** Node.js, Express, Zod, Prisma
- **Tooling:** Nx, Vitest, Supertest, Playwright, GitHub Actions

| Folder                                         | Contents                                        |
| ---------------------------------------------- | ----------------------------------------------- |
| `apps/frontend/shell`                          | Host app: menu and layout, loads the other apps |
| `apps/frontend/notes`                          | Notes micro frontend                            |
| `apps/backend/gateway`                         | The API                                         |
| `apps/e2e`                                     | Browser tests for both sides                    |
| `libs/frontend`, `libs/backend`, `libs/shared` | Shared code                                     |
| `functions/api`                                | Cloudflare proxy                                |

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
