"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  assinaturaRecuperacao,
  criarToken,
  hashSenha,
  iguais,
  NOME_COOKIE,
  opcoesCookie,
  verificarSenha,
} from "@/lib/auth";
import { contaPorEmail, contaPorId, criarConta, definirSenha, EMAIL_RE, existeAdmin, TELEFONE_RE } from "@/lib/dados/utilizadores";
import { auditar } from "@/lib/dados/auditoria";
import { enviarEmail } from "@/lib/mail";
import { emailRecuperacao, emailRegisto } from "@/lib/emails";
import { contarTentativa, excedeuLimite, ipDoPedido, limparTentativas, urlBase } from "@/lib/pedido";
import { caminhoSeguro, marcado, texto, type EstadoAcao } from "@/lib/formulario";
import { areaDe, podeAbrir } from "@/lib/permissoes";
import { marcarAcesso } from "@/lib/sessao";
import { ERROS } from "@/lib/textos";

async function abrirSessao(id: number, senhaHash: string) {
  (await cookies()).set(NOME_COOKIE, criarToken(id, senhaHash), opcoesCookie());
  await marcarAcesso(id);
}

export async function entrar(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const email = texto(fd, "email", 200).toLowerCase();
  const senha = String(fd.get("senha") ?? "");
  const seguinte = caminhoSeguro(texto(fd, "seguinte", 300), "");
  if (!EMAIL_RE.test(email) || !senha) return { ok: false, mensagem: "Indique o email e a palavra-passe." };

  const ip = await ipDoPedido();
  const chave = `entrar:${ip}:${email}`;
  if (excedeuLimite(chave, 5, 10 * 60 * 1000)) return { ok: false, mensagem: ERROS.muitasTentativas };

  let destino: string;
  try {
    let conta = await contaPorEmail(email);

    // Primeiro acesso: sem nenhum administrador, ADMIN_SENHA cria a conta de administrador.
    const senhaAdmin = process.env.ADMIN_SENHA;
    if (!conta && senhaAdmin && senha.length === senhaAdmin.length && iguais(senha, senhaAdmin) && !(await existeAdmin())) {
      const r = await criarConta({ nome: "Administrador", email, papel: "admin", senhaHash: hashSenha(senha) });
      if (!r.ok) return { ok: false, mensagem: r.erro };
      await auditar(r.id, "utilizador.criar", "utilizador", r.id, { bootstrap: true }, ip);
      conta = await contaPorEmail(email);
    }

    if (!conta || !conta.ativo || !verificarSenha(senha, conta.senha_hash)) {
      contarTentativa(chave);
      await auditar(conta?.id ?? null, "sessao.falha", "utilizador", conta?.id ?? null, { email }, ip);
      await new Promise((r) => setTimeout(r, 300));
      return { ok: false, mensagem: "Email ou palavra-passe incorretos." };
    }

    limparTentativas(chave);
    await abrirSessao(conta.id, conta.senha_hash);
    await auditar(conta.id, "sessao.entrar", "utilizador", conta.id, null, ip);
    destino = seguinte && podeAbrir(conta.papel, seguinte) ? seguinte : areaDe(conta.papel);
  } catch (e) {
    console.error("[entrar]", (e as Error).message);
    return { ok: false, mensagem: ERROS.bd };
  }
  redirect(destino);
}

export async function registar(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const nome = texto(fd, "nome", 120);
  const email = texto(fd, "email", 200).toLowerCase();
  const telefone = texto(fd, "telefone", 40);
  const senha = String(fd.get("senha") ?? "");
  const senha2 = String(fd.get("senha2") ?? "");
  if (nome.length < 2) return { ok: false, mensagem: "Indique o seu nome." };
  if (!EMAIL_RE.test(email)) return { ok: false, mensagem: ERROS.email };
  if (telefone && !TELEFONE_RE.test(telefone)) return { ok: false, mensagem: ERROS.telefone };
  if (senha.length < 8) return { ok: false, mensagem: ERROS.senhaCurta };
  if (senha !== senha2) return { ok: false, mensagem: "As palavras-passe não coincidem." };
  if (!marcado(fd, "privacidade")) return { ok: false, mensagem: "Para criar conta, aceite a política de privacidade." };

  const ip = await ipDoPedido();
  if (excedeuLimite(`registo:${ip}`, 5, 60 * 60 * 1000)) return { ok: false, mensagem: ERROS.muitasTentativas };
  contarTentativa(`registo:${ip}`);

  try {
    const r = await criarConta({ nome, email, papel: "cliente", senhaHash: hashSenha(senha), telefone: telefone || null, aceitaMarketing: marcado(fd, "marketing") });
    if (!r.ok) return { ok: false, mensagem: r.erro };
    const conta = await contaPorId(r.id);
    await abrirSessao(r.id, conta!.senha_hash);
    await auditar(r.id, "sessao.registo", "utilizador", r.id, null, ip);
    await enviarEmail(emailRegisto(await urlBase(), nome, email), "registo");
  } catch (e) {
    console.error("[registar]", (e as Error).message);
    return { ok: false, mensagem: ERROS.bd };
  }
  redirect("/conta?bemvindo=1");
}

export async function sair() {
  (await cookies()).delete(NOME_COOKIE);
  redirect("/");
}

export async function pedirRecuperacao(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const email = texto(fd, "email", 200).toLowerCase();
  if (!EMAIL_RE.test(email)) return { ok: false, mensagem: ERROS.email };
  const ip = await ipDoPedido();
  if (excedeuLimite(`recuperar:${ip}`, 5, 30 * 60 * 1000)) return { ok: false, mensagem: ERROS.muitasTentativas };
  contarTentativa(`recuperar:${ip}`);
  const resposta = { ok: true, mensagem: "Se existir uma conta com esse email, enviámos as instruções. Verifique a caixa de correio (e o spam)." };
  try {
    const conta = await contaPorEmail(email);
    if (conta && conta.ativo) {
      const exp = Date.now() + 60 * 60 * 1000;
      const base = await urlBase();
      const link = `${base}/recuperar/nova?u=${conta.id}&exp=${exp}&sig=${assinaturaRecuperacao(conta.id, exp, conta.senha_hash)}`;
      await enviarEmail(emailRecuperacao(base, conta.nome, conta.email, link), "recuperacao");
    }
  } catch (e) {
    console.error("[recuperar]", (e as Error).message);
  }
  return resposta;
}

export async function redefinirSenha(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const uid = Number(texto(fd, "u", 20));
  const exp = Number(texto(fd, "exp", 20));
  const sig = texto(fd, "sig", 100);
  const senha = String(fd.get("senha") ?? "");
  const senha2 = String(fd.get("senha2") ?? "");
  if (senha.length < 8) return { ok: false, mensagem: ERROS.senhaCurta };
  if (senha !== senha2) return { ok: false, mensagem: "As palavras-passe não coincidem." };
  try {
    const conta = Number.isInteger(uid) ? await contaPorId(uid) : null;
    if (!conta || !conta.ativo || !Number.isFinite(exp) || exp < Date.now() || !iguais(sig, assinaturaRecuperacao(uid, exp, conta.senha_hash))) {
      return { ok: false, mensagem: "O link expirou ou já foi usado. Peça um novo." };
    }
    await definirSenha(uid, hashSenha(senha));
    await auditar(uid, "sessao.recuperar", "utilizador", uid, null, await ipDoPedido());
  } catch (e) {
    console.error("[redefinir]", (e as Error).message);
    return { ok: false, mensagem: ERROS.bd };
  }
  redirect("/entrar?redefinida=1");
}
