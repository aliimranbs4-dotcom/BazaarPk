import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
const categories = ["Mobile Phones","Computers and Laptops","Electronics","Cars and Vehicles","Motorcycles","Property and Real Estate","Clothes and Fashion","Shoes","Watches","Furniture","Home Appliances","Gaming Products","Sports Equipment","Industrial Equipment","Agricultural Equipment","Collectibles","Beauty Products","Accessories","Business Equipment","Other Legal Products"];
export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const { q = "", category = "" } = await searchParams;
  const { rows } = await db.query(
    "SELECT id,title,category,price_pkr,city FROM products WHERE status='active' AND strpos(lower(title),lower($1))>0 AND ($2='' OR category=$2) ORDER BY created_at DESC LIMIT 24",
    [String(q), String(category)]).catch((e) => { console.error(e); return { rows: null }; });
  return (<>
    <h1>Buy and sell in Lahore</h1>
    <form className="search" action="/">
      <input name="q" defaultValue={q} placeholder="Search products" aria-label="Search products" />
      <select name="category" defaultValue={category} aria-label="Category"><option value="">All categories</option>{categories.map(c => <option key={c}>{c}</option>)}</select>
      <button>Search</button>
    </form>
    <h2 id="listings">Listings in Lahore</h2>
    {!rows ? <p className="error">Listings could not be loaded. Try again shortly.</p>
      : !rows.length ? <p>No listings found yet.</p>
      : <div className="grid">{rows.map(p => <article className="card" key={p.id}><h3>{p.title}</h3><p className="price">PKR {Number(p.price_pkr).toLocaleString("en-PK")}</p><p>{p.category}, {p.city}</p></article>)}</div>}
  </>);
}
