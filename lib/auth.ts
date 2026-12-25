import { cookies } from "next/headers";
import { createHash, randomBytes } from "node:crypto";
import { db } from "./db";
const sha = (t: string) => createHash("sha256").update(t).digest("hex");
export async function createSession(userId: number) {
  const token = randomBytes(32).toString("hex");
  await db.query("INSERT INTO sessions VALUES($1,$2,now()+interval '8 hours')", [sha(token), userId]);
  (await cookies()).set("session", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 28800 });
}
export async function currentUser() {
  const token = (await cookies()).get("session")?.value;
  if (!token) return null;
  const { rows } = await db.query<{ id: number; name: string; role: string }>(
    "SELECT u.id,u.name,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now() AND u.active", [sha(token)]);
  return rows[0] ?? null;
}
export async function destroySession() {
  const jar = await cookies();
  const token = jar.get("session")?.value;
  if (token) await db.query("DELETE FROM sessions WHERE token_hash=$1", [sha(token)]);
  jar.delete("session");
}
