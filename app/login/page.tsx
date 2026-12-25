import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { verifyPassword, hashPassword } from "@/lib/password.mjs";
const dummy = hashPassword("unused-dummy-password");
async function login(form: FormData) {
  "use server";
  const email = String(form.get("email")).trim().toLowerCase().slice(0, 200);
  const password = String(form.get("password")).slice(0, 200);
  // Record first, then count, so parallel guesses cannot slip past the limit
  await db.query("INSERT INTO login_attempts(email) VALUES($1)", [email]);
  const n = await db.query("SELECT count(*)::int c FROM login_attempts WHERE email=$1 AND at>now()-interval '15 minutes'", [email]);
  if (n.rows[0].c > 5) redirect("/login?error=wait");
  const { rows } = await db.query("SELECT id,password_hash,role,active FROM users WHERE email=$1", [email]);
  const ok = verifyPassword(password, rows[0]?.password_hash ?? dummy);
  if (!ok || !rows[0]?.active) redirect("/login?error=invalid");
  await db.query("DELETE FROM login_attempts WHERE email=$1", [email]);
  await createSession(rows[0].id);
  redirect(rows[0].role === "user" ? "/" : "/admin");
}
export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (<><h1>Sign in</h1>
    {error && <p className="error">{error === "wait" ? "Too many attempts. Wait 15 minutes." : "Email or password is incorrect."}</p>}
    <form action={login} className="stack">
      <input name="email" type="email" placeholder="Email" required /><input name="password" type="password" placeholder="Password" required /><button>Sign in</button>
    </form></>);
}
