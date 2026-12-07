import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import EmbeddedPostgres from "embedded-postgres";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const databaseDir = path.join(root, ".data", "pg");
const port = 5433;

const pg = new EmbeddedPostgres({
  databaseDir,
  user: "atelier",
  password: "atelier",
  port,
  persistent: true,
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
});

if (!fs.existsSync(path.join(databaseDir, "PG_VERSION"))) {
  await pg.initialise();
}

await pg.start();

try {
  await pg.createDatabase("atelier");
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  if (!/already exists/i.test(message)) throw error;
}

console.log(
  `PostgreSQL is ready at postgresql://atelier:atelier@localhost:${port}/atelier`,
);
console.log("Leave this process running while you use the app.");

process.stdin.resume();
