import Fastify from "fastify";
import type { Entry, NewEntry } from "@starter/shared";
import type { connect } from "./db.ts";

const body = {
  type: "object",
  required: ["name", "message"],
  additionalProperties: false,
  properties: {
    name: { type: "string", pattern: "\\S", maxLength: 40 },
    message: { type: "string", pattern: "\\S", maxLength: 280 },
  },
};

function serialize(row: NewEntry & { id: string; createdAt: Date }): Entry {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

export function buildApp(db: ReturnType<typeof connect>, logger = false) {
  const app = Fastify({
    logger,
    ajv: { customOptions: { coerceTypes: false, removeAdditional: false } },
  });
  const entries = db.orm.public.Entry;
  app.addHook("onClose", async () => {
    await db.close();
  });

  app.get("/api/health", async () => ({ status: "ok" }));
  app.get("/api/entries", async () => {
    const rows = await entries
      .orderBy([(e) => e.createdAt.desc(), (e) => e.id.desc()])
      .limit(20)
      .all();
    return rows.map(serialize);
  });
  app.post<{ Body: NewEntry }>("/api/entries", { schema: { body } }, async (request, reply) => {
    const { name, message } = request.body;
    const row = await entries.create({ name: name.trim(), message: message.trim() });
    return reply.code(201).send(serialize(row));
  });

  return app;
}
