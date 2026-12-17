import { execFileSync } from "node:child_process";

const config = JSON.parse(
  execFileSync("docker", ["compose", "config", "--format", "json"], { encoding: "utf8" }),
);
const { environment, ports } = config.services.postgres;
const port = ports?.find(({ target }) => target === 5432);

if (!port?.published || !port.host_ip) {
  throw new Error("Publish the postgres service on an explicit host IP and port in compose.yaml");
}

const { POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB } = environment;
if (!POSTGRES_USER || !POSTGRES_PASSWORD || !POSTGRES_DB) {
  throw new Error("Set POSTGRES_USER, POSTGRES_PASSWORD and POSTGRES_DB in compose.yaml");
}

const url = new URL(`postgresql://${port.host_ip}:${port.published}`);
url.username = encodeURIComponent(POSTGRES_USER);
url.password = encodeURIComponent(POSTGRES_PASSWORD);
url.pathname = encodeURIComponent(POSTGRES_DB);
console.log(url.href);
