// Configurações e conteúdos do website editáveis no painel (PROMPT §8 e §17).
import "server-only";
import { cache } from "react";
import { q } from "../db";

export type Linha = { titulo: string; texto: string };

export type Definicoes = {
  empresa_nome: string;
  telefone: string;
  whatsapp: string;
  email: string;
  morada: string;
  horario: string;
  facebook: string;
  instagram: string;
  email_notificacoes: string;
  entrega_ativa: boolean;
  recolha_ativa: boolean;
  entrega_custo_cve: number | null;
  pagamento_info: string;
  sobre_texto: string;
  empresa_texto: string;
  vantagens: Linha[];
  sobre_destaques: Linha[];
  servicos: Linha[];
};

/** Chaves editáveis no painel e respetivo valor por omissão. */
export const PADRAO: Record<string, string> = {
  empresa_nome: "Abrudi LDA",
  telefone: "",
  whatsapp: "",
  email: "",
  morada: "",
  horario: "",
  facebook: "",
  instagram: "",
  email_notificacoes: "",
  entrega_ativa: "1",
  recolha_ativa: "1",
  entrega_custo_cve: "",
  pagamento_info: "",
  sobre_texto: "",
  empresa_texto: "",
  vantagens: "",
  sobre_destaques: "",
  servicos: "",
};
export const CHAVES = Object.keys(PADRAO);

/** "Título | texto" por linha. */
export function lerLinhas(texto: string): Linha[] {
  return texto
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [titulo, ...resto] = l.split("|");
      return { titulo: titulo.trim(), texto: resto.join("|").trim() };
    })
    .filter((l) => l.titulo);
}

function montar(v: Record<string, string>): Definicoes {
  const custo = Number(v.entrega_custo_cve);
  return {
    empresa_nome: v.empresa_nome || "ABRUDI",
    telefone: v.telefone,
    whatsapp: v.whatsapp,
    email: v.email,
    morada: v.morada,
    horario: v.horario,
    facebook: v.facebook,
    instagram: v.instagram,
    email_notificacoes: v.email_notificacoes,
    entrega_ativa: v.entrega_ativa === "1",
    recolha_ativa: v.recolha_ativa === "1",
    entrega_custo_cve: v.entrega_custo_cve !== "" && Number.isFinite(custo) && custo >= 0 ? Math.round(custo) : null,
    pagamento_info: v.pagamento_info,
    sobre_texto: v.sobre_texto,
    empresa_texto: v.empresa_texto,
    vantagens: lerLinhas(v.vantagens),
    sobre_destaques: lerLinhas(v.sobre_destaques),
    servicos: lerLinhas(v.servicos),
  };
}

export async function valoresBrutos(): Promise<Record<string, string>> {
  const linhas = await q<{ chave: string; valor: string }>("SELECT chave, valor FROM definicoes");
  const v = { ...PADRAO };
  for (const l of linhas) if (l.chave in v) v[l.chave] = l.valor;
  return v;
}

export const lerDefinicoes = cache(async (): Promise<Definicoes> => {
  try {
    return montar(await valoresBrutos());
  } catch (e) {
    console.error("[definições]", (e as Error).message);
    return montar({ ...PADRAO });
  }
});

export async function guardarDefinicoes(valores: Record<string, string>, uid: number) {
  for (const [chave, valor] of Object.entries(valores)) {
    if (!CHAVES.includes(chave)) continue;
    await q(
      `INSERT INTO definicoes (chave, valor, atualizado, atualizado_por) VALUES ($1, $2, now(), $3)
       ON CONFLICT (chave) DO UPDATE SET valor = EXCLUDED.valor, atualizado = now(), atualizado_por = EXCLUDED.atualizado_por`,
      [chave, valor.slice(0, 5000), uid]
    );
  }
}

export function linkWhatsapp(numero: string, texto?: string): string | null {
  const digitos = numero.replace(/\D/g, "");
  if (digitos.length < 7) return null;
  const completo = digitos.length === 7 ? `238${digitos}` : digitos;
  return `https://wa.me/${completo}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;
}

export function linkTelefone(numero: string): string | null {
  const limpo = numero.replace(/[^\d+]/g, "");
  return limpo.length >= 7 ? `tel:${limpo}` : null;
}

export function textoPagamento(d: Definicoes): string {
  return d.pagamento_info || "A ABRUDI contacta-o para confirmar o pagamento (sem pagamento online).";
}
