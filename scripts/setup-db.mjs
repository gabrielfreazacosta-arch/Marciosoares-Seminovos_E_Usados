import { readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("DATABASE_URL não está definida no .env.local");
  process.exit(1);
}

const sql = await readFile(path.join(process.cwd(), "db", "schema.sql"), "utf8");
const client = new pg.Client({ connectionString });

try {
  await client.connect();
  await client.query(sql);
  console.log("Banco preparado com sucesso.");
} catch (error) {
  console.error("Falha ao preparar o banco:", error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}