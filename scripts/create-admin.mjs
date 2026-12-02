import { randomBytes, scryptSync } from "node:crypto";
import pg from "pg";

const { DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME, ADMIN_ROLE } = process.env;
const role = ADMIN_ROLE || "inventory_manager";

if (!DATABASE_URL || !ADMIN_EMAIL || !ADMIN_PASSWORD || !ADMIN_NAME) {
  console.error("Defina DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD e ADMIN_NAME no .env.local");
  process.exit(1);
}
if (!["technical_admin", "inventory_manager"].includes(role)) {
  console.error("ADMIN_ROLE deve ser technical_admin ou inventory_manager");
  process.exit(1);
}
if (ADMIN_PASSWORD.length < 10) {
  console.error("A senha precisa ter pelo menos 10 caracteres.");
  process.exit(1);
}

const salt = randomBytes(16);
const hash = scryptSync(ADMIN_PASSWORD, salt, 64);
const passwordHash = `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;

const client = new pg.Client({ connectionString: DATABASE_URL });

try {
  await client.connect();
  await client.query(
    `INSERT INTO users (email, name, password_hash, role)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (email) DO UPDATE
       SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash, role = EXCLUDED.role, active = true`,
    [ADMIN_EMAIL.trim().toLowerCase(), ADMIN_NAME.trim(), passwordHash, role],
  );
  console.log(`Usuário ${ADMIN_EMAIL} criado/atualizado com o perfil ${role}.`);
} catch (error) {
  console.error("Falha ao criar o usuário:", error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}