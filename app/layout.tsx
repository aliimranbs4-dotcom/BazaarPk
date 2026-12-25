import "./globals.css";
export const metadata = { title: "BazarPk", description: "Marketplace in Lahore, Pakistan" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>
    <header><a href="/" className="logo">BazarPk</a><nav><a href="/#listings">Marketplace</a><a href="/login">Sign in</a></nav></header>
    <main>{children}</main>
    <footer>BazarPk, Lahore, Pakistan</footer>
  </body></html>);
}
