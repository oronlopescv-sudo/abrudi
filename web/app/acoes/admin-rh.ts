"use server";

import { refresh } from "next/cache";
import {
  alternarTipoFalta,
  apagarDocumento as apagarDocumentoBd,
  apagarRecibo as apagarReciboBd,
  apagarRegisto,
  calcularLiquido,
  criarTipoFalta,
  gerarRecibo as gerarReciboBd,
  marcarEmailRecibo,
  publicarDocumento as publicarDocumentoBd,
  registarComunicado,
  registarFaltas,
  tiposFalta,
} from "@/lib/dados/rh";
import { colaboradoresAtivos, contaPorId } from "@/lib/dados/utilizadores";
import { auditar } from "@/lib/dados/auditoria";
import { q } from "@/lib/db";
import { guardarFicheiro, lerUpload } from "@/lib/ficheiros";
import { enviarEmail, enviarLote, explicarFalha } from "@/lib/mail";
import { emailComunicado, emailNovoDocumento, emailNovoRecibo } from "@/lib/emails";
import { ipDoPedido, urlBase } from "@/lib/pedido";
import { autorizado } from "@/lib/sessao";
import { eColaborador } from "@/lib/permissoes";
import { dataValida, inteiro, marcado, texto, textoOuNull, type EstadoAcao } from "@/lib/formulario";
import { mesAno } from "@/lib/formatos";
import { ERROS } from "@/lib/textos";
import { gerarPdfSalario } from "@/lib/pdf-salario";

const SEM_PERMISSAO = { ok: false, mensagem: ERROS.permissao };

async function colaborador(id: number | null) {
  if (!id) return null;
  const c = await contaPorId(id);
  return c && eColaborador(c.papel) ? c : null;
}

/* ---------- Faltas e presenças ---------- */

export async function registarFalta(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const u = await autorizado("faltas");
  if (!u) return SEM_PERMISSAO;
  const alvo = await colaborador(inteiro(fd, "utilizador")).catch(() => null);
  if (!alvo) return { ok: false, mensagem: "Escolha o funcionário." };
  const de = dataValida(texto(fd, "de", 10));
  const ate = dataValida(texto(fd, "ate", 10)) ?? de;
  if (!de || !ate || ate < de) return { ok: false, mensagem: "Indique datas válidas (a data final não pode ser anterior à inicial)." };
  const dias = (Date.parse(ate) - Date.parse(de)) / 86400000 + 1;
  if (dias > 62) return { ok: false, mensagem: "Registe no máximo 62 dias de cada vez." };
  const tipoId = inteiro(fd, "tipo");
  const tipos = await tiposFalta(true);
  if (!tipoId || !tipos.some((t) => t.id === tipoId)) return { ok: false, mensagem: "Escolha o tipo de registo." };
  const anexo = await lerUpload(fd.get("anexo"), "anexo");
  if (!anexo.ok) return { ok: false, mensagem: anexo.erro };
  let n: number;
  try {
    const anexoId = anexo.ficheiro ? await guardarFicheiro(anexo.ficheiro, true, u.id) : null;
    n = await registarFaltas({
      utilizadorId: alvo.id,
      de,
      ate,
      tipoId,
      justificacao: textoOuNull(fd, "justificacao", 1000),
      anexoId,
      porUid: u.id,
      incluirFimDeSemana: marcado(fd, "fins_de_semana"),
    });
    await auditar(u.id, "falta.registar", "utilizador", alvo.id, { de, ate, tipoId, dias: n, anexo: Boolean(anexoId) }, await ipDoPedido());
  } catch (e) {
    console.error("[faltas]", (e as Error).message);
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem: n === 0 ? "Nenhum dia útil no intervalo escolhido." : `Registado(s) ${n} dia(s) para ${alvo.nome}.` };
}

export async function apagarFalta(id: number): Promise<EstadoAcao> {
  const u = await autorizado("faltas");
  if (!u) return SEM_PERMISSAO;
  try {
    const r = await apagarRegisto(id);
    if (r) await auditar(u.id, "falta.apagar", "utilizador", r.utilizador_id, { data: r.data }, await ipDoPedido());
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem: "Registo apagado." };
}

export async function novoTipoFalta(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const u = await autorizado("faltas");
  if (!u) return SEM_PERMISSAO;
  const nome = texto(fd, "nome", 80);
  if (nome.length < 3) return { ok: false, mensagem: "Indique o nome do tipo." };
  try {
    const r = await criarTipoFalta(nome);
    if (!r.ok) return { ok: false, mensagem: r.erro ?? "Não foi possível criar." };
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem: `Tipo "${nome}" criado.` };
}

export async function ativarTipoFalta(id: number): Promise<EstadoAcao> {
  const u = await autorizado("faltas");
  if (!u) return SEM_PERMISSAO;
  try {
    await alternarTipoFalta(id);
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem: "Tipo atualizado." };
}

/* ---------- Folhas de salário ---------- */

export async function publicarRecibo(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const u = await autorizado("recibos");
  if (!u) return SEM_PERMISSAO;
  const alvo = await colaborador(inteiro(fd, "utilizador")).catch(() => null);
  if (!alvo) return { ok: false, mensagem: "Escolha o funcionário." };
  const mes = texto(fd, "mes", 7);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) return { ok: false, mensagem: "Indique o período (mês e ano)." };

  // Validar e recuperar dados de salário
  const bruto_cve = (inteiro(fd, "bruto") || 0) * 100;
  if (bruto_cve <= 0) return { ok: false, mensagem: "Indique o salário bruto." };

  const horas_normais = parseFloat(texto(fd, "horas_normais", 10)) || 0;
  const horas_extraordinarias = parseFloat(texto(fd, "horas_extraordinarias", 10)) || 0;
  const premios_cve = (inteiro(fd, "premios") || 0) * 100;
  const subsidios_cve = (inteiro(fd, "subsidios") || 0) * 100;
  const cotizacoes_cve = (inteiro(fd, "cotizacoes") || 0) * 100;
  const retencao_fonte_cve = (inteiro(fd, "retencao_fonte") || 0) * 100;
  const outro_desconto_cve = (inteiro(fd, "outro_desconto") || 0) * 100;
  const outro_desconto_descricao = textoOuNull(fd, "outro_desconto_descricao", 100);

  const dados = {
    bruto_cve,
    horas_normais,
    horas_extraordinarias,
    premios_cve,
    subsidios_cve,
    cotizacoes_cve,
    retencao_fonte_cve,
    outro_desconto_cve,
    outro_desconto_descricao,
    liquido_cve: calcularLiquido({
      bruto_cve,
      horas_normais,
      horas_extraordinarias,
      premios_cve,
      subsidios_cve,
      cotizacoes_cve,
      retencao_fonte_cve,
      outro_desconto_cve,
      outro_desconto_descricao,
    }),
  };

  let mensagem: string;
  try {
    // Gerar o PDF
    const pdfBytes = await gerarPdfSalario({
      nomeEmpresa: "ABRUDI LDA",
      funcionario: {
        nome: alvo.nome,
        cargo: alvo.cargo || "Colaborador",
        numero_id: String(alvo.id),
      },
      periodo: mes,
      dados,
      faltas: [], // será preenchido em reciboPorId
      notas: textoOuNull(fd, "notas", 2000),
    });

    // Guardar o PDF gerado
    const ficheiro = { data: pdfBytes, name: `Recibo_${alvo.id}_${mes}.pdf`, type: "application/pdf", size: pdfBytes.length };
    const ficheiroId = await guardarFicheiro(ficheiro as any, true, u.id);

    // Guardar recibo com dados de cálculo
    const r = await gerarReciboBd({ utilizadorId: alvo.id, mes, dados, notas: textoOuNull(fd, "notas", 2000), porUid: u.id });

    // Atualizar com o ID do ficheiro
    await q("UPDATE recibos SET ficheiro_id = $1 WHERE id = $2", [ficheiroId, r.id]);

    await auditar(u.id, "recibo.publicar", "recibo", r.id, { utilizador: alvo.id, mes, faltas: r.faltas.length, gerado: true }, await ipDoPedido());
    mensagem = `Folha de ${mesAno(mes)} gerada e publicada para ${alvo.nome} (${r.faltas.length} registo(s) de falta).`;

    if (marcado(fd, "notificar")) {
      const envio = await enviarEmail(emailNovoRecibo(await urlBase(), alvo.email, alvo.nome, mes), "recibo");
      await marcarEmailRecibo(r.id, envio.ok ? "aceite" : "falhado");
      mensagem += envio.ok ? " Funcionário avisado por email." : ` Email não enviado: ${explicarFalha(envio.motivo)}.`;
    }
  } catch (e) {
    console.error("[recibo]", (e as Error).message);
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem };
}

export async function apagarRecibo(id: number): Promise<EstadoAcao> {
  const u = await autorizado("recibos");
  if (!u) return SEM_PERMISSAO;
  try {
    await apagarReciboBd(id);
    await auditar(u.id, "recibo.apagar", "recibo", id, null, await ipDoPedido());
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem: "Folha de salário apagada." };
}

/* ---------- Documentos ---------- */

export async function publicarDocumento(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const u = await autorizado("documentos");
  if (!u) return SEM_PERMISSAO;
  const titulo = texto(fd, "titulo", 200);
  if (titulo.length < 3) return { ok: false, mensagem: "Indique o título do documento." };
  const destino = texto(fd, "destino", 20);
  let alvo: Awaited<ReturnType<typeof contaPorId>> = null;
  if (destino !== "todos") {
    alvo = await contaPorId(Number(destino)).catch(() => null);
    if (!alvo || !alvo.ativo) return { ok: false, mensagem: "Escolha o destinatário." };
  }
  const ficheiro = await lerUpload(fd.get("ficheiro"), "anexo");
  if (!ficheiro.ok) return { ok: false, mensagem: ficheiro.erro };
  if (!ficheiro.ficheiro) return { ok: false, mensagem: "Escolha o ficheiro (PDF, JPG ou PNG)." };
  let mensagem: string;
  try {
    const ficheiroId = await guardarFicheiro(ficheiro.ficheiro, true, u.id);
    const id = await publicarDocumentoBd({ titulo, categoria: textoOuNull(fd, "categoria", 60), utilizadorId: alvo?.id ?? null, ficheiroId, porUid: u.id });
    await auditar(u.id, "documento.publicar", "documento", id, { destinatario: alvo?.id ?? "todos" }, await ipDoPedido());
    mensagem = `Documento "${titulo}" publicado ${alvo ? `para ${alvo.nome}` : "para todos os colaboradores"}.`;
    if (marcado(fd, "notificar")) {
      const base = await urlBase();
      const destinatarios = alvo ? [alvo] : await colaboradoresAtivos();
      const r = await enviarLote(
        destinatarios.map((d) => emailNovoDocumento(base, d.email, d.nome, titulo, eColaborador(d.papel) ? "/funcionario/documentos" : "/conta/documentos")),
        "documento"
      );
      mensagem += r.enviados > 0 ? ` Aviso enviado a ${r.enviados} pessoa(s).` : ` Email não enviado: ${explicarFalha(r.motivo)}.`;
    }
  } catch (e) {
    console.error("[documento]", (e as Error).message);
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem };
}

export async function apagarDocumento(id: number): Promise<EstadoAcao> {
  const u = await autorizado("documentos");
  if (!u) return SEM_PERMISSAO;
  try {
    await apagarDocumentoBd(id);
    await auditar(u.id, "documento.apagar", "documento", id, null, await ipDoPedido());
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem: "Documento apagado." };
}

/* ---------- Comunicados ---------- */

export async function enviarComunicado(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const u = await autorizado("comunicados");
  if (!u) return SEM_PERMISSAO;
  const titulo = texto(fd, "titulo", 200);
  const corpo = texto(fd, "texto", 8000);
  if (titulo.length < 3 || corpo.length < 3) return { ok: false, mensagem: "Indique o título e o texto do comunicado." };
  let mensagem: string;
  try {
    const destinatarios = await colaboradoresAtivos();
    const base = await urlBase();
    const r = marcado(fd, "email")
      ? await enviarLote(destinatarios.map((d) => emailComunicado(base, d.email, titulo, corpo)), "comunicado")
      : { enviados: 0, falhas: 0, motivo: undefined };
    await registarComunicado({ titulo, texto: corpo, porUid: u.id, destinatarios: destinatarios.length, enviados: r.enviados, falhas: r.falhas });
    await auditar(u.id, "comunicado.enviar", "comunicado", null, { titulo, enviados: r.enviados, falhas: r.falhas }, await ipDoPedido());
    mensagem = `Comunicado publicado no portal para ${destinatarios.length} colaborador(es).`;
    if (marcado(fd, "email")) mensagem += r.enviados > 0 ? ` Email aceite para ${r.enviados}.` : ` Email não enviado: ${explicarFalha(r.motivo)}.`;
  } catch (e) {
    console.error("[comunicado]", (e as Error).message);
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem };
}
