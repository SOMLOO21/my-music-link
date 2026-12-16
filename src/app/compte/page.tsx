import { currentUser } from "@/lib/accounts";
import AccountForm from "./AccountForm";

export const dynamic = "force-dynamic";

export const metadata = { title: "Mon compte · My Music Link" };

export default async function ComptePage() {
  const user = await currentUser();
  return (
    <main style={{ maxWidth: 420, margin: "0 auto", padding: "64px 16px" }}>
      <a href="/link" style={{ color: "#64748b", fontSize: 14, textDecoration: "none" }}>← My Music Link</a>
      <h1 style={{ fontSize: 28, margin: "12px 0 24px" }}>{user ? "Mon compte" : "Connexion"}</h1>
      <AccountForm user={user ? { pseudo: user.pseudo, firstName: user.firstName } : null} />
    </main>
  );
}
