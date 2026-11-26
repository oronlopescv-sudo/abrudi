"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { mudarEstado, marcarComoPago, registarReembolso } from "@/lib/dados/encomendas";
import { apagarConta, atualizarConta, contaPorId, contarAdminsAtivos, criarConta, definirSenha, EMAIL_RE, TELEFONE_RE } from "@/lib/dados/utilizadores";
import { mensagemPorId, mudarEstadoMensagem, responderMensagem } from "@/lib/dados/mensagens";
import { CHAVES, guardarDefinicoes } from "@/lib/dados/definicoes";
import { auditar } from "@/lib/dados/auditoria";
import { enviarEmail, explicarFalha } from "@/lib/mail";
import { emailCredenciais, emailEstadoEncomenda, emailRespostaMensagem } from "@/lib/emails";
import { gerarSenha, hashSenha } from "@/lib/auth";
import { ipDoPedido, urlBase } from "@/lib/pedido";
import { autorizado } from "@/lib/sessao";
import { ePapel, podeAtribuir, type Papel } from "@/lib/permissoes";
import { inteiro, marcado, texto, textoOuNull, type EstadoAcao } from "@/lib/formulario";
import { ERROS, ESTADOS_ENCOMENDA, LISTA_ESTADOS, PAPEIS, type EstadoEncomenda } from "@/lib/textos";

const SEM_PERMISSAO = { ok: false, mensagem: ERROS.permissao };

/* ---------- Encomendas ---------- */

export async function alterarEstadoEncomenda(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const u = await autorizado("encomendas");
  if (!u) return SEM_PERMISSAO;
  const id = inteiro(fd, "id");
  const estado = texto(fd, "estado", 30) as EstadoEncomenda;
  const nota = textoOuNull(fd, "nota", 1000);
  if (!id || !LISTA_ESTADOS.includes(estado)) return { ok: false, mensagem: "Escolha um estado válido." };
  let aviso = "";
  try {
    const r = await mudarEstado(id, estado, u.id, nota);
    if (!r.ok) return { ok: false, mensagem: r.erro };
    await auditar(u.id, "encomenda.estado", "encomenda", id, { numero: r.encomenda.numero, estado }, await ipDoPedido());
    if (marcado(fd, "notificar") && r.encomenda.email) {
      const base = await urlBase();
      const envio = await enviarEmail(
        emailEstadoEncomenda(base, r.encomenda.email, r.encomenda.nome, r.encomenda.numero, estado, nota, `${base}/encomendas/${r.encomenda.numero}?t=${r.encomenda.token}`),
        "estado-encomenda"
      );
      aviso = envio.ok ? " Cliente avisado por email." : ` Email não enviado: ${explicarFalha(envio.motivo)}.`;
    }
  } catch (e) {
    console.error("[estado]", (e as Error).message);
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem: `Estado alterado para "${ESTADOS_ENCOMENDA[estado]}".${aviso}` };
}

/* ---------- Contas (colaboradores e clientes) ---------- */

export async function criarColaborador(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const u = await autorizado("funcionarios");
  if (!u) return SEM_PERMISSAO;
  const nome = texto(fd, "nome", 120);
  const email = texto(fd, "email", 200).toLowerCase();
  const telefone = texto(fd, "telefone", 40);
  const papel = texto(fd, "papel", 20);
  const senhaEscrita = String(fd.get("senha") ?? "").trim();
  if (nome.length < 2) return { ok: false, mensagem: "Indique o nome." };
  if (!EMAIL_RE.test(email)) return { ok: false, mensagem: ERROS.email };
  if (telefone && !TELEFONE_RE.test(telefone)) return { ok: false, mensagem: ERROS.telefone };
  if (!ePapel(papel) || !podeAtribuir(u.papel, papel)) return { ok: false, mensagem: "Não pode atribuir esse perfil." };
  if (senhaEscrita && senhaEscrita.length < 8) return { ok: false, mensagem: ERROS.senhaCurta };
  const senha = senhaEscrita || gerarSenha();

  let mensagem: string;
  try {
    const r = await criarConta({ nome, email, papel, senhaHash: hashSenha(senha), telefone: telefone || null, cargo: textoOuNull(fd, "cargo", 100) });
    if (!r.ok) return { ok: false, mensagem: r.erro };
    await auditar(u.id, "utilizador.criar", "utilizador", r.id, { papel }, await ipDoPedido());
    const envio = await enviarEmail(emailCredenciais(await urlBase(), nome, email, senha, PAPEIS[papel]), "credenciais");
    mensagem = envio.ok
      ? `Conta criada. As credenciais foram enviadas para ${email}.`
      : `Conta criada, mas o email não seguiu (${explicarFalha(envio.motivo)}). Palavra-passe provisória: ${senha} — entregue-a pessoalmente.`;
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem };
}

export async function editarConta(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const id = inteiro(fd, "id");
  if (!id) return { ok: false, mensagem: "Conta inválida." };
  const alvo = await contaPorId(id).catch(() => null);
  if (!alvo) return { ok: false, mensagem: "A conta já não existe." };
  const modulo = alvo.papel === "cliente" ? "clientes" : "funcionarios";
  const u = await autorizado(modulo);
  if (!u) return SEM_PERMISSAO;
  if (alvo.papel !== "cliente" && !podeAtribuir(u.papel, alvo.papel)) return SEM_PERMISSAO;

  const nome = texto(fd, "nome", 120);
  const telefone = texto(fd, "telefone", 40);
  if (nome.length < 2) return { ok: false, mensagem: "Indique o nome." };
  if (telefone && !TELEFONE_RE.test(telefone)) return { ok: false, mensagem: ERROS.telefone };
  const ativo = marcado(fd, "ativo");
  let papel: Papel | undefined;
  if (alvo.papel !== "cliente") {
    const pedido = texto(fd, "papel", 20);
    if (!ePapel(pedido) || !podeAtribuir(u.papel, pedido)) return { ok: false, mensagem: "Não pode atribuir esse perfil." };
    papel = pedido;
  }
  if (id === u.id && (!ativo || (papel && papel !== u.papel))) {
    return { ok: false, mensagem: "Não pode desativar nem mudar o perfil da sua própria conta." };
  }
  if (alvo.papel === "admin" && (papel !== "admin" || !ativo) && (await contarAdminsAtivos()) <= 1) {
    return { ok: false, mensagem: "Tem de existir pelo menos um administrador ativo." };
  }
  try {
    await atualizarConta(id, { nome, telefone: telefone || null, cargo: alvo.papel === "cliente" ? undefined : textoOuNull(fd, "cargo", 100), papel, ativo });
    await auditar(u.id, "utilizador.editar", "utilizador", id, { papel, ativo }, await ipDoPedido());
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem: "Conta atualizada." };
}

export async function reporSenha(id: number): Promise<EstadoAcao> {
  const alvo = await contaPorId(id).catch(() => null);
  if (!alvo) return { ok: false, mensagem: "A conta já não existe." };
  const u = await autorizado(alvo.papel === "cliente" ? "clientes" : "funcionarios");
  if (!u) return SEM_PERMISSAO;
  if (alvo.papel !== "cliente" && !podeAtribuir(u.papel, alvo.papel)) return SEM_PERMISSAO;
  const senha = gerarSenha();
  try {
    await definirSenha(id, hashSenha(senha));
    await auditar(u.id, "utilizador.senha", "utilizador", id, null, await ipDoPedido());
    const envio = await enviarEmail(emailCredenciais(await urlBase(), alvo.nome, alvo.email, senha, PAPEIS[alvo.papel]), "credenciais");
    refresh();
    return envio.ok
      ? { ok: true, mensagem: `Nova palavra-passe enviada para ${alvo.email}.` }
      : { ok: true, mensagem: `Palavra-passe reposta, mas o email não seguiu (${explicarFalha(envio.motivo)}). Nova palavra-passe: ${senha}` };
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
}

export async function apagarContaAdmin(id: number): Promise<EstadoAcao> {
  const alvo = await contaPorId(id).catch(() => null);
  if (!alvo) return { ok: false, mensagem: "A conta já não existe." };
  const u = await autorizado(alvo.papel === "cliente" ? "clientes" : "funcionarios");
  if (!u) return SEM_PERMISSAO;
  if (alvo.papel !== "cliente" && !podeAtribuir(u.papel, alvo.papel)) return SEM_PERMISSAO;
  if (id === u.id) return { ok: false, mensagem: "Não pode apagar a sua própria conta." };
  if (alvo.papel === "admin" && (await contarAdminsAtivos()) <= 1) return { ok: false, mensagem: "Não pode apagar o último administrador." };
  try {
    const r = await apagarConta(id);
    if (!r.ok) return { ok: false, mensagem: r.erro ?? "Não foi possível apagar." };
    await auditar(u.id, "utilizador.apagar", "utilizador", id, { email: alvo.email, papel: alvo.papel }, await ipDoPedido());
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
  redirect(alvo.papel === "cliente" ? "/admin/clientes?apagado=1" : "/admin/funcionarios?apagado=1");
}

/* ---------- Mensagens ---------- */

export async function responder(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const u = await autorizado("mensagens");
  if (!u) return SEM_PERMISSAO;
  const id = inteiro(fd, "id");
  const resposta = texto(fd, "resposta", 4000);
  if (!id) return { ok: false, mensagem: "Mensagem inválida." };
  if (resposta.length < 2) return { ok: false, mensagem: "Escreva a resposta." };
  let mensagem: string;
  try {
    const m = await mensagemPorId(id);
    if (!m) return { ok: false, mensagem: "A mensagem já não existe." };
    await responderMensagem(id, resposta, u.id);
    await auditar(u.id, "mensagem.responder", "mensagem", id, null, await ipDoPedido());
    const envio = await enviarEmail(emailRespostaMensagem(await urlBase(), m.email, m.nome, m.assunto, resposta), "resposta");
    mensagem = envio.ok ? `Resposta enviada para ${m.email}.` : `Resposta guardada, mas o email não seguiu (${explicarFalha(envio.motivo)}).`;
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem };
}

export async function arquivarMensagem(id: number, arquivar: boolean): Promise<EstadoAcao> {
  const u = await autorizado("mensagens");
  if (!u) return SEM_PERMISSAO;
  try {
    const m = await mensagemPorId(id);
    if (!m) return { ok: false, mensagem: "A mensagem já não existe." };
    await mudarEstadoMensagem(id, arquivar ? "arquivada" : m.resposta ? "respondida" : "nova");
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem: arquivar ? "Mensagem arquivada." : "Mensagem reaberta." };
}

/* ---------- Configurações e conteúdos ---------- */

export async function guardarConfiguracoes(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const u = await autorizado("configuracoes");
  if (!u) return SEM_PERMISSAO;
  const valores: Record<string, string> = {};
  for (const chave of CHAVES) {
    if (chave === "entrega_ativa" || chave === "recolha_ativa") continue;
    if (fd.has(chave)) valores[chave] = texto(fd, chave, 5000);
  }
  if (fd.has("grupo_encomendas")) {
    valores.entrega_ativa = marcado(fd, "entrega_ativa") ? "1" : "0";
    valores.recolha_ativa = marcado(fd, "recolha_ativa") ? "1" : "0";
    if (valores.entrega_ativa === "0" && valores.recolha_ativa === "0") {
      return { ok: false, mensagem: "Ative pelo menos um método: entrega ou recolha." };
    }
  }
  for (const chave of ["email", "email_notificacoes"]) {
    if (valores[chave] && !EMAIL_RE.test(valores[chave])) return { ok: false, mensagem: `O campo "${chave === "email" ? "Email" : "Email para notificações"}" não é um email válido.` };
  }
  if (valores.telefone && !TELEFONE_RE.test(valores.telefone)) return { ok: false, mensagem: ERROS.telefone };
  if (valores.entrega_custo_cve && !/^\d+$/.test(valores.entrega_custo_cve)) return { ok: false, mensagem: "O custo de entrega é um número inteiro em escudos (ou vazio)." };
  for (const chave of ["facebook", "instagram"]) {
    if (valores[chave] && !/^https:\/\//.test(valores[chave])) return { ok: false, mensagem: "As redes sociais têm de ser links completos que comecem por https://." };
  }
  try {
    await guardarDefinicoes(valores, u.id);
    await auditar(u.id, "definicoes.guardar", "definicoes", null, { chaves: Object.keys(valores) }, await ipDoPedido());
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem: "Configurações guardadas. O site já mostra os novos dados." };
}

/* ---------- Pagamentos ---------- */

export async function marcarEncomendaComoPaga(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const u = await autorizado("encomendas");
  if (!u) return SEM_PERMISSAO;
  const id = inteiro(fd, "id");
  const metodo = texto(fd, "metodo_pagamento", 40);
  if (!id) return { ok: false, mensagem: "Encomenda não encontrada." };
  if (!metodo) return { ok: false, mensagem: "Indique o método de pagamento." };
  try {
    const r = await marcarComoPago(id, u.id, metodo);
    if (!r.ok) return { ok: false, mensagem: r.erro };
    await auditar(u.id, "encomenda.pago", "encomenda", id, { metodo }, await ipDoPedido());
  } catch (e) {
    console.error("[pagamento]", (e as Error).message);
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem: "Encomenda marcada como paga. Valor adicionado ao cálculo mensal do cliente." };
}

export async function reembolsarEncomenda(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const u = await autorizado("encomendas");
  if (!u) return SEM_PERMISSAO;
  const id = inteiro(fd, "id");
  const valor = inteiro(fd, "valor");
  const motivo = textoOuNull(fd, "motivo", 200);
  if (!id || !valor || valor <= 0) return { ok: false, mensagem: "Indique os dados corretos." };
  try {
    const r = await registarReembolso(id, valor * 100, motivo, u.id);
    if (!r.ok) return { ok: false, mensagem: r.erro };
    await auditar(u.id, "encomenda.reembolso", "encomenda", id, { valor, motivo }, await ipDoPedido());
  } catch (e) {
    console.error("[reembolso]", (e as Error).message);
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem: "Reembolso registado. Valor deduzido do cálculo mensal." };
}
