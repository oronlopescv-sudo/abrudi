"use server";

import { cookies } from "next/headers";
import { refresh } from "next/cache";
import { criarToken, hashSenha, NOME_COOKIE, opcoesCookie, verificarSenha } from "@/lib/auth";
import { atualizarConta, contaPorId, definirSenha, EMAIL_RE, TELEFONE_RE } from "@/lib/dados/utilizadores";
import { criarMensagem } from "@/lib/dados/mensagens";
import { lerDefinicoes } from "@/lib/dados/definicoes";
import { auditar } from "@/lib/dados/auditoria";
import { enviarEmail } from "@/lib/mail";
import { emailNovaMensagemEmpresa } from "@/lib/emails";
import { contarTentativa, excedeuLimite, ipDoPedido, urlBase } from "@/lib/pedido";
import { utilizadorAtual } from "@/lib/sessao";
import { marcado, texto, type EstadoAcao } from "@/lib/formulario";
import { ERROS } from "@/lib/textos";

/** O próprio utilizador atualiza os seus dados (nunca o perfil nem o email). */
export async function atualizarPerfil(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const u = await utilizadorAtual();
  if (!u) return { ok: false, mensagem: ERROS.sessao };
  const nome = texto(fd, "nome", 120);
  const telefone = texto(fd, "telefone", 40);
  if (nome.length < 2) return { ok: false, mensagem: "Indique o seu nome." };
  if (telefone && !TELEFONE_RE.test(telefone)) return { ok: false, mensagem: ERROS.telefone };
  try {
    if (u.papel === "cliente") {
      await atualizarConta(u.id, { nome, telefone: telefone || null, morada: texto(fd, "morada", 500) || null, aceitaMarketing: marcado(fd, "marketing") });
    } else {
      await atualizarConta(u.id, { nome, telefone: telefone || null });
    }
    await auditar(u.id, "utilizador.editar", "utilizador", u.id, { proprio: true }, await ipDoPedido());
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem: "Dados guardados." };
}

export async function alterarSenha(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const u = await utilizadorAtual();
  if (!u) return { ok: false, mensagem: ERROS.sessao };
  const atual = String(fd.get("atual") ?? "");
  const nova = String(fd.get("nova") ?? "");
  const nova2 = String(fd.get("nova2") ?? "");
  if (nova.length < 8) return { ok: false, mensagem: ERROS.senhaCurta };
  if (nova !== nova2) return { ok: false, mensagem: "As palavras-passe novas não coincidem." };
  const chave = `senha:${u.id}`;
  if (excedeuLimite(chave, 5, 10 * 60 * 1000)) return { ok: false, mensagem: ERROS.muitasTentativas };
  try {
    const conta = await contaPorId(u.id);
    if (!conta || !verificarSenha(atual, conta.senha_hash)) {
      contarTentativa(chave);
      return { ok: false, mensagem: "A palavra-passe atual está incorreta." };
    }
    const hash = hashSenha(nova);
    await definirSenha(u.id, hash);
    // A sessão antiga deixa de valer; esta continua com um cookie novo.
    (await cookies()).set(NOME_COOKIE, criarToken(u.id, hash), opcoesCookie());
    await auditar(u.id, "utilizador.senha", "utilizador", u.id, { proprio: true }, await ipDoPedido());
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
  return { ok: true, mensagem: "Palavra-passe alterada. As outras sessões abertas foram terminadas." };
}

export async function enviarSuporte(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const u = await utilizadorAtual();
  if (!u) return { ok: false, mensagem: ERROS.sessao };
  const assunto = texto(fd, "assunto", 200);
  const mensagem = texto(fd, "mensagem", 4000);
  if (assunto.length < 3) return { ok: false, mensagem: "Indique o assunto." };
  if (mensagem.length < 5) return { ok: false, mensagem: "Escreva a sua mensagem." };
  if (excedeuLimite(`suporte:${u.id}`, 10, 60 * 60 * 1000)) return { ok: false, mensagem: ERROS.muitasTentativas };
  contarTentativa(`suporte:${u.id}`);
  try {
    await criarMensagem({ tipo: "suporte", nome: u.nome, email: u.email, telefone: u.telefone, assunto, texto: mensagem, utilizadorId: u.id });
    const defs = await lerDefinicoes();
    if (defs.email_notificacoes && EMAIL_RE.test(defs.email_notificacoes)) {
      await enviarEmail(
        emailNovaMensagemEmpresa(await urlBase(), defs.email_notificacoes, { tipo: "Suporte", nome: u.nome, email: u.email, telefone: u.telefone, assunto, texto: mensagem }),
        "mensagem-empresa"
      );
    }
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem: "Pedido enviado. A resposta aparece aqui e no seu email." };
}
