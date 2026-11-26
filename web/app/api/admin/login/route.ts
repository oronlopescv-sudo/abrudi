import { NextResponse } from "next/server";
import {
  criarToken,
  verificarSenha,
  registarFalha,
  loginPermitido,
  cookieSessao,
  NOME_COOKIE,
  hashSenha,
  type Sessao,
} from "@/lib/auth";
import { utilizadorPorEmail, totalUtilizadores, criarUtilizador } from "@/lib/db";

export async function POST(req: Request) {
  let email = "";
  let senha = "";
  try {
    const body = (await req.json()) as { email?: string; senha?: string };
    email = String(body?.email ?? "").trim().toLowerCase();
    senha = String(body?.senha ?? "");
  } catch {
    return NextResponse.json({ ok: false, error: "corpo" }, { status: 400 });
  }
  if (!email || !senha) {
    return NextResponse.json({ ok: false, error: "faltam-dados" }, { status: 400 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!loginPermitido(ip)) {
    return NextResponse.json({ ok: false, error: "muitas-tentativas" }, { status: 429 });
  }

  const util = await utilizadorPorEmail(email);

  // Bootstrap: primeira entrada cria a conta do admin (senha do env; email
  // é o próprio que entra na primeira vez).
  if (!util && senha === (process.env.ADMIN_SENHA || "") && process.env.ADMIN_SENHA) {
    const total = await totalUtilizadores();
    if (total === 0) {
      const r = await criarUtilizador({
        nome: "Administrador",
        email: email,
        papel: "admin",
        senhaHash: hashSenha(senha),
      });
      if (!r.ok) return NextResponse.json({ ok: false, error: r.erro }, { status: 503 });
      const novo = await utilizadorPorEmail(email);
      if (!novo) return NextResponse.json({ ok: false, error: "bd" }, { status: 503 });
      const sess: Sessao = {
        uid: novo.id,
        nome: novo.nome,
        email: novo.email,
        papel: "admin",
        exp: Date.now() + 7 * 24 * 3600 * 1000,
      };
      const res = NextResponse.json({ ok: true });
      res.headers.set("Set-Cookie", `${NOME_COOKIE}=${encodeURIComponent(criarToken(sess))}; ${cookieSessao()}`);
      return res;
    }
  }

  if (!util || !util.ativo || !verificarSenha(senha, util.senha_hash)) {
    registarFalha(ip);
    await new Promise((r) => setTimeout(r, 350));
    return NextResponse.json({ ok: false, error: "credenciais" }, { status: 401 });
  }

  const sess: Sessao = {
    uid: util.id,
    nome: util.nome,
    email: util.email,
    papel: util.papel,
    exp: Date.now() + 7 * 24 * 3600 * 1000,
  };
  const res = NextResponse.json({ ok: true, papel: util.papel });
  res.headers.set("Set-Cookie", `${NOME_COOKIE}=${encodeURIComponent(criarToken(sess))}; ${cookieSessao()}`);
  return res;
}
