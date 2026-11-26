import { NextResponse } from "next/server";
import { sessaoDeReq } from "@/lib/auth";
import { listarComunicados, emailsFuncionarios, registarComunicado } from "@/lib/db";
import { enviarComunicadoTodos } from "@/lib/mail";

function semSessao() {
  return NextResponse.json({ ok: false, error: "sessao" }, { status: 401 });
}

export async function GET(req: Request) {
  const sess = sessaoDeReq(req);
  if (!sess || sess.papel !== "admin") return semSessao();
  const dados = await listarComunicados();
  return NextResponse.json({ ok: !!dados, comunicados: dados ?? [] });
}

export async function POST(req: Request) {
  const sess = sessaoDeReq(req);
  if (!sess || sess.papel !== "admin") return semSessao();
  const body = (await req.json().catch(() => ({}))) as { titulo?: string; texto?: string };
  const titulo = String(body?.titulo ?? "").trim();
  const texto = String(body?.texto ?? "").trim();
  if (!titulo || !texto || titulo.length > 200) {
    return NextResponse.json({ ok: false, error: "dados-invalidos" }, { status: 400 });
  }
  const emails = (await emailsFuncionarios()) ?? [];
  if (emails.length === 0) {
    const registo = await registarComunicado({ titulo, texto, criadoPor: sess.uid, enviados: 0, falhas: 0 });
    if (!registo.ok) {
      return NextResponse.json({ ok: false, error: "registo", detalhe: registo.erro }, { status: 503 });
    }
    return NextResponse.json({ ok: true, semDestinatarios: true, enviados: 0, falhas: 0 }, { status: 200 });
  }
  const res = await enviarComunicadoTodos(emails, titulo, texto);
  const registo = await registarComunicado({
    titulo,
    texto,
    criadoPor: sess.uid,
    enviados: res.enviados,
    falhas: res.falhas,
  });
  if (!registo.ok) {
    return NextResponse.json({ ok: false, error: "registo", detalhe: registo.erro }, { status: 503 });
  }
  return NextResponse.json(res, { status: 200 });
}
