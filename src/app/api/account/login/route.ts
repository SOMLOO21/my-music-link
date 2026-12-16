import { checkLogin, startSession } from "@/lib/accounts";

export async function POST(req: Request) {
  const body = (await req.json()) as { pseudo?: string; password?: string };
  const user = await checkLogin(String(body.pseudo ?? ""), String(body.password ?? ""));
  if (!user) return Response.json({ error: "Pseudo ou mot de passe incorrect." }, { status: 401 });
  return Response.json({ user }, { headers: { "Set-Cookie": await startSession(user.id) } });
}
