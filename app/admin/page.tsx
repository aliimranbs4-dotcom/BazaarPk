import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUser, destroySession } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password.mjs";
const roles = ["administrator","finance_manager","support_manager","moderator","verification_officer","super_admin"];
async function createAdmin(form: FormData) {
  "use server";
  const me = await currentUser();
  if (me?.role !== "super_admin") redirect("/login");
  const v = (k: string) => String(form.get(k) ?? "").trim();
  const mine = await db.query("SELECT password_hash FROM users WHERE id=$1", [me.id]);
  if (!verifyPassword(String(form.get("confirm")), mine.rows[0].password_hash)) redirect("/admin?msg=confirm");
  if (!roles.includes(v("role")) || !v("name") || !v("username") || !v("email") || v("password").length < 12) redirect("/admin?msg=invalid");
  const c = await db.connect();
  let msg = "created";
  try {
    await c.query("BEGIN");
    await c.query("INSERT INTO users(name,username,email,password_hash,role) VALUES($1,$2,$3,$4,$5)",
      [v("name"), v("username"), v("email").toLowerCase(), hashPassword(String(form.get("password"))), v("role")]);
    await c.query("INSERT INTO audit_logs(actor_id,action,detail) VALUES($1,'admin_created',$2)", [me.id, `${v("username")} as ${v("role")}`]);
    await c.query("COMMIT");
  } catch { await c.query("ROLLBACK"); msg = "failed"; }
  finally { c.release(); }
  redirect(`/admin?msg=${msg}`);
}
async function logout() { "use server"; await destroySession(); redirect("/login"); }
const messages: Record<string, string> = { created: "Administrator created.", confirm: "Your password is incorrect.", invalid: "Complete every field. Password needs 12+ characters.", failed: "Could not create. The email or username may be taken." };
export default async function Admin({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const me = await currentUser();
  if (!me || me.role === "user") redirect("/login");
  const { msg } = await searchParams;
  const s = (await db.query("SELECT (SELECT count(*) FROM users) users,(SELECT count(*) FROM products WHERE status='active') active,(SELECT count(*) FROM products WHERE status='pending') pending")).rows[0];
  const isSuper = me.role === "super_admin";
  const logs = isSuper ? (await db.query("SELECT a.id,a.action,a.detail,a.at,u.username FROM audit_logs a JOIN users u ON u.id=a.actor_id ORDER BY a.id DESC LIMIT 20")).rows : [];
  return (<><h1>Dashboard overview</h1>
    <div className="grid">{[["Total users", s.users], ["Active listings", s.active], ["Pending approvals", s.pending]].map(([l, n]) => <div className="card" key={l}><p>{l}</p><h2>{n}</h2></div>)}</div>
    {isSuper && <><h2>Add administrator</h2>{msg && <p role="status">{messages[msg]}</p>}
      <form action={createAdmin} className="stack">
        <input name="name" placeholder="Full name" required /><input name="username" placeholder="Username" required /><input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Temporary password (12+ characters)" minLength={12} required autoComplete="new-password" />
        <select name="role" aria-label="Role">{roles.map(r => <option key={r} value={r}>{r.replaceAll("_", " ")}</option>)}</select>
        <input name="confirm" type="password" placeholder="Your own password, to confirm" required /><button>Create administrator</button>
      </form>
      <h2>Recent admin activity</h2>{logs.map(l => <p key={l.id}>{l.at.toLocaleString("en-PK", { timeZone: "Asia/Karachi" })}: {l.username}, {l.action}, {l.detail}</p>)}</>}
    <form action={logout}><p><button>Sign out</button></p></form></>);
}
