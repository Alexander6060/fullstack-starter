import { buildApp } from "./app.ts";
import { connect } from "./db.ts";

const app = buildApp(connect(), true);
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => void app.close());
}
await app.listen({ host: "127.0.0.1", port: 3000 });
