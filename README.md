# Fullstack Starter

A GitHub template for full-stack TypeScript apps.

## Create a project

[Use this template](https://github.com/Alexander6060/fullstack-starter/generate) to create a repository, then clone your new repository and open its directory.

Or use the GitHub CLI to create a private repository and clone it in one step. Replace `my-new-app` with your project name.

```sh
gh repo create my-new-app \
  --template Alexander6060/fullstack-starter \
  --private --clone

cd my-new-app
```

## Tech Stack

The following tech stack is used:

- Bun workspaces
- Fastify
- React + Vite
- Prisma 8 + PostgreSQL
- Docker Compose
- Oxlint + Oxfmt
- GitHub Actions CI

## Run this locally

Install Node.js 22.18+ on the 22.x line, Bun 1.4.0 and Docker with Compose. If you use nvm, run `nvm install` in the project root to select the version from `.nvmrc`.

From the root of your new repository, run the following commands.

```sh
bun install --frozen-lockfile
bun run dev
```

The dev script starts PostgreSQL, generates the Prisma contract, applies migrations, then starts [Fastify](http://127.0.0.1:3000/api/health) and [the guestbook](http://localhost:5173). Press Ctrl+C to stop both apps and Docker Compose. The database volume persists.

### Database configuration

[compose.yaml](compose.yaml) defines the local credentials, database and published port. The project name defaults to the root package name. Choose a unique lowercase name before first startup or set `COMPOSE_PROJECT_NAME` in your shell. Use the same name for every command in a session.

The root scripts read the resolved Compose configuration and pass `DATABASE_URL` to the apps and Prisma in memory. No local `.env` file is needed. The full `bun run dev` command always targets local Compose. For an external database, export `DATABASE_URL` in your shell and run `bun run dev:apps`. Run `bun run db:migrate` separately if you intend to migrate that database.

PostgreSQL applies initialization settings only to new volumes. If you used an earlier version of this starter with a database named `starter`, you can keep it and create the new project database alongside it. Run these commands once with the default project name and unchanged credentials.

```sh
bun run db:up
bash scripts/with-db.sh docker compose exec postgres sh -c 'createdb -U "$POSTGRES_USER" "$POSTGRES_DB"'
```

## Project layout

| Path                | Purpose                                                           |
| ------------------- | ----------------------------------------------------------------- |
| `apps/api`          | Fastify routes, Prisma contract, migrations and integration tests |
| `apps/web`          | React UI, Vite proxy and component tests                          |
| `packages/shared`   | TypeScript request and response types                             |
| `packages/tsconfig` | Strict compiler settings shared by both apps                      |

## Development

Run these commands from the root. To run tests without the dev servers, start PostgreSQL with `bun run db:up` and apply migrations with `bun run db:migrate`. Stop it afterward with `bun run db:down`. Use a local development database for tests. The API suite inserts a note and removes it after the test.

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

[GitHub Actions](.github/workflows/ci.yml) runs on pull requests and pushes to main. The read-only `verify` job installs the frozen lockfile, checks for high and critical advisories, verifies the generated contract, migrates a fresh PostgreSQL database and runs `bun run check`.

[Dependabot](.github/dependabot.yml) opens weekly update PRs for Bun dependencies, GitHub Actions and the Compose image. Related Prisma and React packages are grouped. After `verify` passes, a separate job automatically squash-merges single-commit Dependabot PRs to main when every update is a minor or patch release. Major upgrades, unclassified updates and PRs with extra commits stay open for review.

The merge job checks the Dependabot signature and requires the PR head to match the tested commit. It uses GitHub’s built-in token and requires squash merging to be enabled.

The root override keeps the Prisma CLI’s transitive `tar` dependency on a patched version. Revisit it when the upstream dependency supports version 8.
