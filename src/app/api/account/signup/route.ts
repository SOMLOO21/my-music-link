import { createUser, startSession, validateSignup } from "@/lib/accounts";

export async function POST(req: Request) {
  const data = validateSignup((await req.json()) as Record<string, string>);
  if ("error" in data) return Response.json({ error: data.error }, { status: 400 });
  const created = await createUser(data);
  if ("error" in created) return Response.json({ error: created.error }, { status: 409 });
  return Response.json({ user: created.user }, { status: 201, headers: { "Set-Cookie": await startSession(created.user.id) } });
}
