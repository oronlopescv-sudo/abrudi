"use server";

import { redirect } from "next/navigation";
import { criarEncomenda, procurarParaAcompanhar } from "@/lib/dados/encomendas";
import { lerDefinicoes, textoPagamento } from "@/lib/dados/definicoes";
import { criarMensagem } from "@/lib/dados/mensagens";
import { cancelarSubscricao } from "@/lib/dados/publicidade";
import { auditar } from "@/lib/dados/auditoria";
import { EMAIL_RE, TELEFONE_RE } from "@/lib/dados/utilizadores";
import { enviarEmail } from "@/lib/mail";
import { emailEncomendaCliente, emailEncomendaEmpresa, emailNovaMensagemEmpresa } from "@/lib/emails";
import { contarTentativa, excedeuLimite, ipDoPedido, urlBase } from "@/lib/pedido";
import { utilizadorAtual } from "@/lib/sessao";
import { assinaturaNewsletter, iguais } from "@/lib/auth";
import { texto, type EstadoAcao } from "@/lib/formulario";
import { ERROS, TIPOS_MENSAGEM } from "@/lib/textos";

export type DadosCheckout = {
  nome: string;
  telefone: string;
  email: string;
  metodo: "entrega" | "recolha";
  morada: string;
  notas: string;
  itens: { id: number; qtd: number }[];
};

export type RespostaCheckout = { ok: true; numero: string; token: string; emailEnviado: boolean } | { ok: false; mensagem: string };

export async function submeterEncomenda(d: DadosCheckout): Promise<RespostaCheckout> {
  const nome = String(d?.nome ?? "").trim().slice(0, 120);
  const telefone = String(d?.telefone ?? "").trim().slice(0, 40);
  const email = String(d?.email ?? "").trim().toLowerCase().slice(0, 200);
  const morada = String(d?.morada ?? "").trim().slice(0, 500);
  const notas = String(d?.notas ?? "").trim().slice(0, 1000);
  const metodo = d?.metodo === "entrega" ? "entrega" : d?.metodo === "recolha" ? "recolha" : null;

  if (nome.length < 2) return { ok: false, mensagem: "Indique o nome para a encomenda." };
  if (!TELEFONE_RE.test(telefone)) return { ok: false, mensagem: ERROS.telefone };
  if (email && !EMAIL_RE.test(email)) return { ok: false, mensagem: ERROS.email };
  if (!metodo) return { ok: false, mensagem: "Escolha entrega ou recolha." };

  const itens = (Array.isArray(d?.itens) ? d.itens : [])
    .map((i) => ({ produtoId: Number(i?.id), quantidade: Number(i?.qtd) }))
    .filter((i) => Number.isInteger(i.produtoId) && Number.isInteger(i.quantidade) && i.quantidade >= 1 && i.quantidade <= 999);
  if (itens.length === 0 || itens.length > 50) return { ok: false, mensagem: "O carrinho está vazio." };

  const ip = await ipDoPedido();
  if (excedeuLimite(`encomenda:${ip}`, 10, 60 * 60 * 1000)) return { ok: false, mensagem: ERROS.muitasTentativas };

  try {
    const defs = await lerDefinicoes();
    if (metodo === "entrega" && !defs.entrega_ativa) return { ok: false, mensagem: "A entrega não está disponível. Escolha recolha na loja." };
    if (metodo === "recolha" && !defs.recolha_ativa) return { ok: false, mensagem: "A recolha não está disponível. Escolha entrega." };
    if (metodo === "entrega" && morada.length < 5) return { ok: false, mensagem: "Indique a morada de entrega." };

    const u = await utilizadorAtual();
    const r = await criarEncomenda({
      clienteId: u?.papel === "cliente" ? u.id : null,
      nome,
      telefone,
      email: email || null,
      metodo,
      morada: morada || null,
      notas: notas || null,
      itens,
      custoEntrega: defs.entrega_custo_cve ?? 0,
    });
    if (!r.ok) return { ok: false, mensagem: r.erro };
    contarTentativa(`encomenda:${ip}`);
    const e = r.encomenda;
    await auditar(u?.id ?? null, "encomenda.criar", "encomenda", e.id, { numero: e.numero, total: e.total_cve }, ip);

    const base = await urlBase();
    const link = `${base}/encomendas/${e.numero}?t=${e.token}`;
    let emailEnviado = false;
    if (e.email) {
      emailEnviado = (await enviarEmail(emailEncomendaCliente(base, e, link, textoPagamento(defs)), "encomenda")).ok;
    }
    if (defs.email_notificacoes && EMAIL_RE.test(defs.email_notificacoes)) {
      await enviarEmail(emailEncomendaEmpresa(base, defs.email_notificacoes, e, `${base}/admin/encomendas/${e.id}`), "encomenda-empresa");
    }
    return { ok: true, numero: e.numero, token: e.token, emailEnviado };
  } catch (err) {
    console.error("[encomenda]", (err as Error).message);
    return { ok: false, mensagem: ERROS.bd };
  }
}

export async function acompanharEncomenda(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const numero = texto(fd, "numero", 20).toUpperCase();
  const contacto = texto(fd, "contacto", 200);
  if (!/^ENQ-\d{4}-\d{4,}$/.test(numero)) return { ok: false, mensagem: "Indique o número da encomenda, por exemplo ENQ-2026-0001." };
  if (!contacto) return { ok: false, mensagem: "Indique o email ou o telefone usados na encomenda." };
  const ip = await ipDoPedido();
  if (excedeuLimite(`acompanhar:${ip}`, 10, 10 * 60 * 1000)) return { ok: false, mensagem: ERROS.muitasTentativas };
  let destino: string | null = null;
  try {
    const enc = await procurarParaAcompanhar(numero, contacto);
    if (enc) destino = `/encomendas/${enc.numero}?t=${enc.token}`;
  } catch (e) {
    console.error("[acompanhar]", (e as Error).message);
    return { ok: false, mensagem: ERROS.bd };
  }
  if (!destino) {
    contarTentativa(`acompanhar:${ip}`);
    return { ok: false, mensagem: "Não encontrámos nenhuma encomenda com esses dados." };
  }
  redirect(destino);
}

export async function enviarMensagem(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  // Campo invisível: robôs preenchem-no, pessoas não.
  if (texto(fd, "website", 100)) return { ok: true, mensagem: "Mensagem enviada. Obrigado!" };
  const tipo = texto(fd, "tipo", 20) === "servico" ? "servico" : "contacto";
  const nome = texto(fd, "nome", 120);
  const email = texto(fd, "email", 200).toLowerCase();
  const telefone = texto(fd, "telefone", 40);
  const assunto = texto(fd, "assunto", 200) || TIPOS_MENSAGEM[tipo];
  const mensagem = texto(fd, "mensagem", 4000);
  if (nome.length < 2) return { ok: false, mensagem: "Indique o seu nome." };
  if (!EMAIL_RE.test(email)) return { ok: false, mensagem: ERROS.email };
  if (telefone && !TELEFONE_RE.test(telefone)) return { ok: false, mensagem: ERROS.telefone };
  if (mensagem.length < 5) return { ok: false, mensagem: "Escreva a sua mensagem." };

  const ip = await ipDoPedido();
  if (excedeuLimite(`mensagem:${ip}`, 5, 30 * 60 * 1000)) return { ok: false, mensagem: ERROS.muitasTentativas };
  contarTentativa(`mensagem:${ip}`);
  try {
    const u = await utilizadorAtual();
    await criarMensagem({ tipo, nome, email, telefone: telefone || null, assunto, texto: mensagem, utilizadorId: u?.id ?? null });
    const defs = await lerDefinicoes();
    if (defs.email_notificacoes && EMAIL_RE.test(defs.email_notificacoes)) {
      await enviarEmail(
        emailNovaMensagemEmpresa(await urlBase(), defs.email_notificacoes, { tipo: TIPOS_MENSAGEM[tipo], nome, email, telefone: telefone || null, assunto, texto: mensagem }),
        "mensagem-empresa"
      );
    }
  } catch (e) {
    console.error("[mensagem]", (e as Error).message);
    return { ok: false, mensagem: ERROS.bd };
  }
  return { ok: true, mensagem: "Mensagem enviada. A ABRUDI responde para o email indicado. Obrigado!" };
}

export async function cancelarNewsletter(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const email = texto(fd, "e", 200).toLowerCase();
  const sig = texto(fd, "t", 100);
  if (!EMAIL_RE.test(email) || !sig || !iguais(sig, assinaturaNewsletter(email))) {
    return { ok: false, mensagem: "Link inválido. Use o link do último email recebido." };
  }
  try {
    await cancelarSubscricao(email);
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
  return { ok: true, mensagem: "Pronto: deixou de receber publicidade da ABRUDI." };
}
