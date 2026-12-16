import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Music Link",
  description: "Smart links pour artistes, avec pixel Meta et Conversions API intégrés.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body style={{ margin: 0, fontFamily: "Inter, system-ui, sans-serif", background: "#f8fafc", color: "#0f172a" }}>{children}</body>
    </html>
  );
}
