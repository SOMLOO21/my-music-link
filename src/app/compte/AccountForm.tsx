"use client";

import { useState } from "react";

const input: React.CSSProperties = { width: "100%", boxSizing: "border-box", height: 44, padding: "0 12px", border: "1px solid #e2e8f0", borderRadius: 10, fontSize: 15, marginBottom: 12 };
const button: React.CSSProperties = { width: "100%", height: 46, border: 0, borderRadius: 10, background: "#111827", color: "#fff", fontSize: 15, fontWeight: 600, cursor: "pointer" };

export default function AccountForm({ user }: { user: { pseudo: string; firstName: string } | null }) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) {
    return (
      <div>
        <p>Connecté en tant que <b>@{user.pseudo}</b>.</p>
        <a href="/link" style={{ ...button, display: "grid", placeItems: "center", textDecoration: "none", marginBottom: 12 }}>Mes smart links</a>
        <button
          style={{ ...button, background: "#fff", color: "#111827", border: "1px solid #e2e8f0" }}
          onClick={async () => {
            await fetch("/api/account/logout", { method: "POST" });
            location.reload();
          }}
        >
          Me déconnecter
        </button>
      </div>
    );
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch(`/api/account/${mode}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!res.ok) return setError(data.error || "Une erreur est survenue, réessaie.");
    location.href = "/link";
  }

  return (
    <form onSubmit={submit}>
      {mode === "signup" && (
        <>
          <input style={input} name="firstName" placeholder="Prénom" required />
          <input style={input} name="lastName" placeholder="Nom" required />
        </>
      )}
      <input style={input} name="pseudo" placeholder="Pseudo ou e-mail" autoComplete="username" required />
      <input style={input} name="password" type="password" placeholder="Mot de passe" autoComplete={mode === "login" ? "current-password" : "new-password"} required />
      {error && <p style={{ color: "#dc2626", fontSize: 14 }}>{error}</p>}
      <button style={button} disabled={busy}>{mode === "login" ? "Me connecter" : "Créer mon compte"}</button>
      <p style={{ textAlign: "center", fontSize: 14, color: "#64748b" }}>
        {mode === "login" ? "Pas encore de compte ? " : "Déjà un compte ? "}
        <button type="button" onClick={() => setMode(mode === "login" ? "signup" : "login")} style={{ border: 0, background: "none", color: "#4f46e5", cursor: "pointer", fontSize: 14 }}>
          {mode === "login" ? "Créer un compte" : "Me connecter"}
        </button>
      </p>
    </form>
  );
}
