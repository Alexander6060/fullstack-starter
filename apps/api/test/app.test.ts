import assert from "node:assert/strict";
import { after, test } from "node:test";
import type { Entry } from "@starter/shared";
import { buildApp } from "../src/app.ts";
import { connect } from "../src/db.ts";

const db = connect();
const app = buildApp(db);
const url = "/api/entries";
after(async () => {
  await app.close();
});

test("health endpoint reports that the server is up", async () => {
  const response = await app.inject("/api/health");
  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.json(), { status: "ok" });
});

test("rejects malformed entries before writing", async () => {
  for (const message of ["   ", "x".repeat(281), 42, null]) {
    const response = await app.inject({ method: "POST", url, payload: { name: "Ada", message } });
    assert.equal(response.statusCode, 400);
  }
});

test("a posted entry appears in the guestbook", async (t) => {
  const payload = { name: "Ada", message: " Hello from the test suite! " };
  const created = await app.inject({ method: "POST", url, payload });
  assert.equal(created.statusCode, 201, created.body);
  const entry = created.json<Entry>();
  t.after(async () => {
    await db.orm.public.Entry.where({ id: entry.id }).delete();
  });
  assert.equal(entry.message, payload.message.trim());
  assert.equal(entry.name, payload.name);
  const list = await app.inject(url);
  assert.equal(list.statusCode, 200, list.body);
  assert.deepEqual(
    list.json<Entry[]>().find((e) => e.id === entry.id),
    entry,
  );
});
