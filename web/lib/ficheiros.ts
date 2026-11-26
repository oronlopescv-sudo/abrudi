// Ficheiros guardados na base de dados: fotografias públicas e documentos privados.
// Valida tipo (assinatura binária + extensão) e tamanho antes de guardar (PROMPT §11).
import "server-only";
import { q, q1, type Ligacao } from "./db";
import { assinaturaFicheiro, iguais } from "./auth";

export type TipoUpload = "imagem" | "pdf" | "anexo";

const MB = 1024 * 1024;
const EXTENSOES: Record<string, string[]> = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "application/pdf": [".pdf"],
};
const REGRAS: Record<TipoUpload, { max: number; mimes: string[]; descricao: string }> = {
  imagem: { max: 3 * MB, mimes: ["image/jpeg", "image/png", "image/webp"], descricao: "JPG, PNG ou WEBP até 3 MB" },
  pdf: { max: 5 * MB, mimes: ["application/pdf"], descricao: "PDF até 5 MB" },
  anexo: { max: 5 * MB, mimes: ["application/pdf", "image/jpeg", "image/png"], descricao: "PDF, JPG ou PNG até 5 MB" },
};

export function descricaoUpload(tipo: TipoUpload): string {
  return REGRAS[tipo].descricao;
}

function detetarMime(b: Buffer): string | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length >= 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.length >= 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  if (b.length >= 5 && b.toString("ascii", 0, 5) === "%PDF-") return "application/pdf";
  return null;
}

export type Upload = { nome: string; mime: string; dados: Buffer };
export type LeituraUpload = { ok: true; ficheiro: Upload } | { ok: false; erro: string } | { ok: true; ficheiro: null };

/** Lê um campo de ficheiro de um FormData. Sem ficheiro escolhido devolve ficheiro: null. */
export async function lerUpload(valor: FormDataEntryValue | null, tipo: TipoUpload): Promise<LeituraUpload> {
  if (!valor || typeof valor === "string" || valor.size === 0) return { ok: true, ficheiro: null };
  const regra = REGRAS[tipo];
  if (valor.size > regra.max) return { ok: false, erro: `O ficheiro "${valor.name}" é demasiado grande (${regra.descricao}).` };
  const dados = Buffer.from(await valor.arrayBuffer());
  const mime = detetarMime(dados);
  const nome = (valor.name || "ficheiro").replace(/[^\p{L}\p{N}._ -]/gu, "_").slice(-120);
  const ext = nome.toLowerCase().match(/\.[a-z0-9]+$/)?.[0] ?? "";
  if (!mime || !regra.mimes.includes(mime) || !EXTENSOES[mime].includes(ext)) {
    return { ok: false, erro: `Tipo de ficheiro não aceite em "${valor.name}" (${regra.descricao}).` };
  }
  return { ok: true, ficheiro: { nome, mime, dados } };
}

export async function guardarFicheiro(f: Upload, privado: boolean, criadoPor: number | null, ligacao?: Ligacao): Promise<number> {
  const r = await q1<{ id: number }>(
    "INSERT INTO ficheiros (nome, mime, tamanho, dados, privado, criado_por) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
    [f.nome, f.mime, f.dados.length, f.dados, privado, criadoPor],
    ligacao
  );
  return r!.id;
}

export async function lerFicheiro(id: number) {
  return q1<{ id: number; nome: string; mime: string; tamanho: number; dados: Buffer; privado: boolean }>(
    "SELECT id, nome, mime, tamanho, dados, privado FROM ficheiros WHERE id = $1",
    [id]
  );
}

export async function apagarFicheiro(id: number, ligacao?: Ligacao) {
  await q("DELETE FROM ficheiros WHERE id = $1", [id], ligacao);
}

export function caminhoImagem(id: number): string {
  return `/api/imagens/${id}`;
}

/** Link temporário (15 min) para um documento privado, válido só para quem o pediu. */
export function linkTemporario(id: number, uid: number, minutos = 15): string {
  const exp = Date.now() + minutos * 60 * 1000;
  return `/api/ficheiros/${id}?u=${uid}&exp=${exp}&sig=${assinaturaFicheiro(id, uid, exp)}`;
}

export function linkValido(id: number, uid: number, exp: number, sig: string): boolean {
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  return iguais(sig, assinaturaFicheiro(id, uid, exp));
}

export function nomeSeguro(nome: string): string {
  return nome.replace(/[^\w.\- ]/g, "_");
}
