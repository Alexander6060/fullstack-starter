# Fullstack Starter

[![CI](https://github.com/Alexander6060/fullstack-starter/actions/workflows/ci.yml/badge.svg)](https://github.com/Alexander6060/fullstack-starter/actions/workflows/ci.yml)

A small TypeScript monorepo with a working guestbook. React sends notes through Vite’s development proxy to Fastify. The API validates each request and uses Prisma 8 to store the latest entries in PostgreSQL.

Bun manages workspaces, dependencies and scripts. Node.js runs Fastify, Vite and the test suites. Prisma 8 is pinned to release candidates, with the generated contract and initial migration checked in.

## Run locally

Install Node.js 22.18+ on the 22.x line, Bun 1.4.0 and Docker with Compose. If you use nvm, run `nvm install` in the project root to select the version from `.nvmrc`.

```sh
git clone https://github.com/Alexander6060/fullstack-starter.git
cd fullstack-starter
cp apps/api/.env.example apps/api/.env
bun install --frozen-lockfile
bun run db:up
bun run db:migrate
bun run dev
```

Open [the guestbook](http://localhost:5173) and post a note. Fastify listens at [127.0.0.1:3000](http://127.0.0.1:3000/api/health). Docker Compose runs PostgreSQL 18 on loopback port 55432. The example credentials are for local development only.

Stop the development servers with Ctrl+C. Run `bun run db:down` to stop PostgreSQL and retain the data volume.

## Try the API

```sh
curl http://127.0.0.1:3000/api/health
curl -X POST http://127.0.0.1:3000/api/entries \
  -H 'Content-Type: application/json' \
  -d '{"name":"Ada","message":"Hello from the terminal!"}'
curl http://127.0.0.1:3000/api/entries
```

POST returns the saved note with a UUID and timestamp (201). Both fields are required. Names can contain up to 40 characters and messages up to 280. Invalid input returns 400. GET returns up to 20 notes, newest first.

## Project layout

| Path                | Purpose                                                           |
| ------------------- | ----------------------------------------------------------------- |
| `apps/api`          | Fastify routes, Prisma contract, migrations and integration tests |
| `apps/web`          | React UI, Vite proxy and component tests                          |
| `packages/shared`   | TypeScript request and response types                             |
| `packages/tsconfig` | Strict compiler settings shared by both apps                      |

## Development

Run these commands from the root. Use a local development database for tests. The API suite inserts a note and removes it after the test.

| Command                          | What it does                                                                             |
| -------------------------------- | ---------------------------------------------------------------------------------------- |
| `bun run check`                  | Check formatting, lint, type-check, test and build both apps                             |
| `bun run test`                   | Run Node’s test runner against PostgreSQL plus Vitest and React Testing Library in jsdom |
| `bun run lint`                   | Run Oxlint                                                                               |
| `bun run format`                 | Format source files with Oxfmt                                                           |
| `bun run build`                  | Compile the API and bundle the web app into their respective dist directories            |
| `bun run start`                  | Start the compiled API                                                                   |
| `bun run --cwd apps/web preview` | Preview the web build with the API running                                               |

To change the schema, edit [the contract](apps/api/src/prisma/contract.ts), then run the following commands. Review the migration before applying it and commit both the generated files and the migration.

```sh
bun run db:generate
bun run db:plan --name add-field
bun run db:migrate
bun run db:verify
```

## CI and dependency updates

[GitHub Actions](.github/workflows/ci.yml) runs on pull requests and pushes to main with read-only repository access. It installs the frozen lockfile, checks for high and critical advisories, verifies the generated contract, migrates a fresh PostgreSQL database and runs `bun run check`.

[Dependabot](.github/dependabot.yml) opens weekly update PRs for Bun dependencies, GitHub Actions and the Compose image. Related Prisma and React packages are grouped. Updates run through CI and remain open for review before merging. The root override keeps the Prisma CLI’s transitive `tar` dependency on a patched version. Revisit it when the upstream dependency supports version 8.
