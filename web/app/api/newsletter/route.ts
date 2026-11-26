import { subscrever } from "@/lib/dados/publicidade";
import { EMAIL_RE } from "@/lib/dados/utilizadores";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { email?: unknown };
  const email = String(body?.email ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return Response.json({ ok: false, error: "email-invalido" }, { status: 400 });
  try {
    await subscrever(email);
  } catch {
    return Response.json({ ok: false, error: "bd-indisponivel" }, { status: 503 });
  }
  return Response.json({ ok: true });
}
