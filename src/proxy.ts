// Domaine personnel d'un artiste (ex. artiste.fr) : seuls ses smart links y sont servis.
// artiste.fr/<titre> → /l/<titre> ; le reste du site n'y est pas accessible.
// (Next.js 16 : ce fichier remplace l'ancien middleware.ts.)
import { NextResponse, type NextRequest } from "next/server";
import { HOME_SLUG, customHost } from "@/link/domains";

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (!customHost(req.headers.get("host"))) return NextResponse.next();
  if (pathname.startsWith("/l/") || pathname.startsWith("/_next/")) return NextResponse.next();
  const slug = pathname === "/" ? HOME_SLUG : /^\/[a-zA-Z0-9-]{1,60}\/?$/.test(pathname) ? pathname.replace(/^\/|\/$/g, "") : null;
  if (!slug) return new NextResponse("Page introuvable.", { status: 404 });
  const url = req.nextUrl.clone();
  url.pathname = `/l/${slug}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
