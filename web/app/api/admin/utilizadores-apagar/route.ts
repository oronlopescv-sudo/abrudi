import { NextResponse } from "next/server";
import { sessaoDeReq } from "@/lib/auth";
import { apagarUtilizador, contagemAdmins, utilizadorPorId } from "@/lib/db";

export async function POST(req: Request) {
  const sess = sessaoDeReq(req);
  if (!sess || sess.papel !== "admin") {
    return NextResponse.json({ ok: false, error: "sessao" }, { status: 401 });
  }
  const body = (await req.json().catch(() => ({}))) as { id?: number };
  const id = Number(body?.id);
  if (!id) return NextResponse.json({ ok: false, error: "id" }, { status: 400 });
  if (id === sess.uid) {
    return NextResponse.json({ ok: false, error: "propria-conta" }, { status: 400 });
  }
  // O guard do último admin aplica-se apenas a CONTAS ADMIN.
  const alvo = await utilizadorPorId(id);
  if (!alvo) return NextResponse.json({ ok: false, error: "nao-existe" }, { status: 400 });
  if (alvo.papel === "admin" && (await contagemAdmins()) <= 1) {
    return NextResponse.json({ ok: false, error: "ultimo-admin" }, { status: 400 });
  }
  const r = await apagarUtilizador(id);
  return NextResponse.json(r, { status: r.ok ? 200 : 400 });
}
