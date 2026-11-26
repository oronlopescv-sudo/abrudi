// Criptografia de sessões e tokens (sem dependências: scrypt + HMAC-SHA256).
import "server-only";
import crypto from "node:crypto";

export const NOME_COOKIE = "abrudi-sessao";
const DURACAO_S = 7 * 24 * 3600;

function segredo(): string {
  const s = process.env.APP_SECRET;
  if (!s || s.length < 16) throw new Error("APP_SECRET não definido (mínimo 16 caracteres)");
  return s;
}

export function hashSenha(senha: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(senha, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

export function verificarSenha(senha: string, guardado: string): boolean {
  const [salt, hash] = guardado.split(":");
  if (!salt || !hash) return false;
  const tentativa = crypto.scryptSync(senha, salt, 32);
  const alvo = Buffer.from(hash, "hex");
  return alvo.length === tentativa.length && crypto.timingSafeEqual(alvo, tentativa);
}

/** Senha legível, sem caracteres ambíguos. */
export function gerarSenha(): string {
  const letras = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  const b = crypto.randomBytes(12);
  let s = "";
  for (let i = 0; i < 12; i++) s += letras[b[i] % letras.length];
  return s;
}

export function tokenAleatorio(bytes = 24): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export function assinar(texto: string): string {
  return crypto.createHmac("sha256", segredo()).update(texto).digest("base64url");
}

export function iguais(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

/** Muda quando a senha muda: invalida sessões e links de recuperação antigos. */
export function versaoSenha(senhaHash: string): string {
  return crypto.createHash("sha256").update(senhaHash).digest("base64url").slice(0, 16);
}

type Token = { uid: number; sv: string; exp: number };

export function criarToken(uid: number, senhaHash: string): string {
  const dados: Token = { uid, sv: versaoSenha(senhaHash), exp: Date.now() + DURACAO_S * 1000 };
  const corpo = Buffer.from(JSON.stringify(dados)).toString("base64url");
  return `${corpo}.${assinar(corpo)}`;
}

export function lerToken(token: string | undefined | null): Token | null {
  if (!token) return null;
  const [corpo, sig] = token.split(".");
  if (!corpo || !sig || !iguais(sig, assinar(corpo))) return null;
  try {
    const t = JSON.parse(Buffer.from(corpo, "base64url").toString()) as Token;
    if (!Number.isInteger(t.uid) || typeof t.sv !== "string" || t.exp < Date.now()) return null;
    return t;
  } catch {
    return null;
  }
}

export function opcoesCookie() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: DURACAO_S,
    secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "0",
  };
}

/* Recuperação de palavra-passe: o link deixa de valer quando a senha muda. */
export function assinaturaRecuperacao(uid: number, exp: number, senhaHash: string): string {
  return assinar(`recuperar.${uid}.${exp}.${versaoSenha(senhaHash)}`);
}

/* Links temporários de documentos privados, ligados ao utilizador que os pediu. */
export function assinaturaFicheiro(id: number, uid: number, exp: number): string {
  return assinar(`ficheiro.${id}.${uid}.${exp}`);
}

/* Cancelar a subscrição de publicidade sem iniciar sessão. */
export function assinaturaNewsletter(email: string): string {
  return assinar(`newsletter.${email.trim().toLowerCase()}`);
}
