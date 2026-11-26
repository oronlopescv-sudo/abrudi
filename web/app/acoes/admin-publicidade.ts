"use server";

import { refresh } from "next/cache";
import {
  anuncioPorId,
  apagarAnuncio as apagarAnuncioBd,
  destinatariosPublicidade,
  gravarAnuncio,
  registarCampanha,
} from "@/lib/dados/publicidade";
import { auditar } from "@/lib/dados/auditoria";
import { caminhoImagem, guardarFicheiro, lerUpload } from "@/lib/ficheiros";
import { enviarLote, explicarFalha } from "@/lib/mail";
import { emailCampanha } from "@/lib/emails";
import { assinaturaNewsletter } from "@/lib/auth";
import { ipDoPedido, urlBase } from "@/lib/pedido";
import { autorizado } from "@/lib/sessao";
import { dataValida, inteiro, marcado, texto, textoOuNull, urlSegura, type EstadoAcao } from "@/lib/formulario";
import { ERROS } from "@/lib/textos";

const SEM_PERMISSAO = { ok: false, mensagem: ERROS.permissao };

export async function guardarAnuncio(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const u = await autorizado("publicidade");
  if (!u) return SEM_PERMISSAO;
  const id = inteiro(fd, "id");
  const titulo = texto(fd, "titulo", 200);
  if (titulo.length < 3) return { ok: false, mensagem: "Indique o título do anúncio." };
  const linkBruto = textoOuNull(fd, "url", 500);
  const url = urlSegura(linkBruto);
  if (linkBruto && !url) return { ok: false, mensagem: "O link tem de começar por https:// ou ser um caminho do site (ex.: /produtos)." };
  const inicio = dataValida(textoOuNull(fd, "inicio", 10));
  const fim = dataValida(textoOuNull(fd, "fim", 10));
  if (inicio && fim && fim < inicio) return { ok: false, mensagem: "A data de fim não pode ser anterior à de início." };
  const foto = await lerUpload(fd.get("imagem"), "imagem");
  if (!foto.ok) return { ok: false, mensagem: foto.erro };
  try {
    const imagem = foto.ficheiro ? caminhoImagem(await guardarFicheiro(foto.ficheiro, false, u.id)) : null;
    const r = await gravarAnuncio(id, { titulo, texto: textoOuNull(fd, "texto", 1000), url, botao: textoOuNull(fd, "botao", 60), imagem, ativo: marcado(fd, "ativo"), inicio, fim });
    if (!r) return { ok: false, mensagem: "O anúncio já não existe." };
    await auditar(u.id, "anuncio.guardar", "anuncio", r, { titulo, ativo: marcado(fd, "ativo") }, await ipDoPedido());
  } catch (e) {
    console.error("[anúncio]", (e as Error).message);
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem: id ? "Anúncio atualizado." : "Anúncio criado. Se estiver ativo, aparece a quem abrir o site." };
}

export async function apagarAnuncio(id: number): Promise<EstadoAcao> {
  const u = await autorizado("publicidade");
  if (!u) return SEM_PERMISSAO;
  try {
    await apagarAnuncioBd(id);
    await auditar(u.id, "anuncio.apagar", "anuncio", id, null, await ipDoPedido());
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem: "Anúncio apagado." };
}

export async function enviarCampanha(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const u = await autorizado("publicidade");
  if (!u) return SEM_PERMISSAO;
  const assunto = texto(fd, "assunto", 200);
  const corpo = texto(fd, "texto", 8000);
  if (assunto.length < 3 || corpo.length < 5) return { ok: false, mensagem: "Indique o assunto e o texto da campanha." };
  const anuncioId = inteiro(fd, "anuncio");
  let mensagem: string;
  try {
    const anuncio = anuncioId ? await anuncioPorId(anuncioId) : null;
    const destinatarios = await destinatariosPublicidade();
    if (destinatarios.length === 0) return { ok: false, mensagem: "Ainda não há clientes que tenham aceitado receber publicidade." };
    const base = await urlBase();
    const r = await enviarLote(
      destinatarios.map((email) =>
        emailCampanha(
          base,
          email,
          assunto,
          corpo,
          `${base}/newsletter/cancelar?e=${encodeURIComponent(email)}&t=${assinaturaNewsletter(email)}`,
          anuncio ? { imagem: anuncio.imagem, url: anuncio.url, botao: anuncio.botao_texto } : undefined
        )
      ),
      "campanha"
    );
    await registarCampanha({ assunto, texto: corpo, anuncioId: anuncio?.id ?? null, destinatarios: destinatarios.length, enviados: r.enviados, falhas: r.falhas, porUid: u.id });
    await auditar(u.id, "campanha.enviar", "campanha", null, { assunto, destinatarios: destinatarios.length, enviados: r.enviados }, await ipDoPedido());
    mensagem = r.enviados > 0
      ? `Campanha aceite pelo serviço de email para ${r.enviados} de ${destinatarios.length} destinatário(s).`
      : `Campanha registada, mas não enviada: ${explicarFalha(r.motivo)}.`;
  } catch (e) {
    console.error("[campanha]", (e as Error).message);
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem };
}
