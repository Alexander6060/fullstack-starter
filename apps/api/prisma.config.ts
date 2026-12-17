import { existsSync } from "node:fs";
import { definePrismaConfig } from "prisma/config";
import { defineConfig } from "@prisma/orm-postgres/config";

if (existsSync(".env")) process.loadEnvFile(".env");

export default definePrismaConfig({
  skills: { agents: [] },
  orm: defineConfig({
    contract: "./src/prisma/contract.ts",
    output: "./src/prisma/generated",
    db: { connection: process.env.DATABASE_URL! },
  }),
});
