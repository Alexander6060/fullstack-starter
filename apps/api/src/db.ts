import "temporal-polyfill/global";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "./prisma/generated/contract.d.ts";
import json from "./prisma/generated/contract.json" with { type: "json" };

export function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Set DATABASE_URL or copy apps/api/.env.example to apps/api/.env");
  return postgres({ contract: contractFromJson<Contract>(json), url });
}
