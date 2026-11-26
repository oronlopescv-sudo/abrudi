import { NextResponse } from "next/server";
import { sessaoDeReq, hashSenha, gerarSenha } from "@/lib/auth";
import { listarUtilizadores, criarUtilizador, totalUtilizadores } from "@/lib/db";
import { enviarCredenciais } from "@/lib/mail";

function semSessao() {
  return NextResponse.json({ ok: false, error: "sessao" }, { status: 401 });
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(req: Request) {
  const sess = sessaoDeReq(req);
  if (!sess || sess.papel !== "admin") return semSessao();
  const dados = await listarUtilizadores();
  return NextResponse.json({ ok: !!dados, utilizadores: dados ?? [] });
}

export async function POST(req: Request) {
  const sess = sessaoDeReq(req);
  if (!sess || sess.papel !== "admin") return semSessao();
  const body = (await req.json().catch(() => ({}))) as {
    nome?: string;
    email?: string;
    papel?: string;
    senha?: string;
  };
  const nome = String(body?.nome ?? "").trim();
  const email = String(body?.email ?? "").trim().toLowerCase();
  const papel = body?.papel === "funcionario" ? "funcionario" : "admin";
  if (!nome || !EMAIL_RE.test(email)) {
    return NextResponse.json({ ok: false, error: "dados-invalidos" }, { status: 400 });
  }

  const generated = String(body?.senha ?? "").trim() === "";
  const senha = generated ? gerarSenha() : String(body?.senha ?? "").trim();
  if (senha.length < 5) {
    return NextResponse.json({ ok: false, error: "senha-curta" }, { status: 400 });
  }

  const r = await criarUtilizador({ nome, email, papel, senhaHash: hashSenha(senha) });
  if (!r.ok) return NextResponse.json(r, { status: 400 });

  const emailRes = await enviarCredenciais({ email, nome, senha, papel });
  // Sem envio: a senha volta UMA vez ao admin que criou a conta (fallback
  // honesto) — só quando foi GERADA; a que o admin escreveu não se repete.
  const corpo: Record<string, unknown> = { ok: true, emailEnviado: emailRes.ok };
  if (!emailRes.ok && generated) {
    corpo.senha = senha;
    corpo.motivo = emailRes.motivo ?? "desconhecido";
  } else if (!emailRes.ok) {
    corpo.motivo = emailRes.motivo ?? "desconhecido";
  }
  return NextResponse.json(corpo, { status: 200 });
}

export async function DELETE(req: Request) {
  const sess = sessaoDeReq(req);
  if (!sess || sess.papel !== "admin") return semSessao();
  // Apagar via /utilizadores-apagar (POST) — rota única simples.
  return NextResponse.json({ ok: false, error: "usa-post" }, { status: 405 });
}

// A contagem de admins protege contra apagar o último — usada noutra rota.
export const _totalUtilizadores = totalUtilizadores;
