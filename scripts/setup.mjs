import { readFileSync } from "node:fs";
import pg from "pg";
import { hashPassword } from "../lib/password.mjs";
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
try {
  await db.query("BEGIN");
  await db.query("SELECT pg_advisory_xact_lock(1)");
  await db.query(readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8"));
  const { rowCount } = await db.query("SELECT 1 FROM users WHERE role='super_admin'");
  if (rowCount) console.log("Super Administrator already exists. Nothing created.");
  else {
    const { INITIAL_ADMIN_NAME: n, INITIAL_ADMIN_EMAIL: e, INITIAL_ADMIN_USERNAME: u, INITIAL_ADMIN_PASSWORD: p } = process.env;
    if (!n || !e || !u || !p || p.length < 12) throw new Error("Set all INITIAL_ADMIN_* values (password: 12+ characters).");
    const r = await db.query("INSERT INTO users(name,email,username,password_hash,role) VALUES($1,$2,$3,$4,'super_admin') RETURNING id",
      [n, e.toLowerCase(), u, hashPassword(p)]);
    await db.query("INSERT INTO audit_logs(actor_id,action,detail) VALUES($1,'initial_setup','Super Administrator created')", [r.rows[0].id]);
    console.log("Super Administrator created.");
  }
  await db.query("COMMIT");
} catch (err) { await db.query("ROLLBACK"); console.error(err.message); process.exitCode = 1; }
finally { await db.end(); }
