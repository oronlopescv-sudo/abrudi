// Autenticação do painel de administração (zero dependências — scrypt + HMAC).
import crypto from "node:crypto";

export type Sessao = {
  uid: number;
  nome: string;
  email: string;
  papel: "admin" | "funcionario";
  exp: number;
};

const COOKIE = "abrudi-admin";
export const NOME_COOKIE = COOKIE;

function segredo() {
  const s = process.env.APP_SECRET;
  if (!s || s.length < 16) throw new Error("APP_SECRET não definido (min 16 caracteres)");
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
  if (alvo.length !== tentativa.length) return false;
  return crypto.timingSafeEqual(alvo, tentativa);
}

export function criarToken(sess: Sessao): string {
  const corpo = Buffer.from(JSON.stringify(sess)).toString("base64url");
  const sig = crypto.createHmac("sha256", segredo()).update(corpo).digest("base64url");
  return `${corpo}.${sig}`;
}

export function lerToken(token: string | undefined | null): Sessao | null {
  if (!token) return null;
  const [corpo, sig] = token.split(".");
  if (!corpo || !sig) return null;
  const esperado = crypto.createHmac("sha256", segredo()).update(corpo).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(esperado);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const sess = JSON.parse(Buffer.from(corpo, "base64url").toString()) as Sessao;
    if (!sess?.uid || sess.exp < Date.now()) return null;
    if (sess.papel !== "admin" && sess.papel !== "funcionario") return null;
    return sess;
  } catch {
    return null;
  }
}

export function sessaoDeReq(req: Request): Sessao | null {
  const header = req.headers.get("cookie") || "";
  const m = header.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  return lerToken(m ? decodeURIComponent(m[1]) : null);
}

export function cookieSessao(): string {
  return [
    `${COOKIE}=`,
    `Path=/`,
    `HttpOnly`,
    `SameSite=Lax`,
    process.env.NODE_ENV === "production" ? `Secure` : "",
    `Max-Age=604800`,
  ]
    .filter(Boolean)
    .join("; ");
}

// Limitador de tentativas de login em memória (5 falhas / 10 min por IP).
const TENTATIVAS = new Map<string, number[]>();
export function loginPermitido(ip: string): boolean {
  const agora = Date.now();
  const lista = (TENTATIVAS.get(ip) || []).filter((t) => agora - t < 10 * 60 * 1000);
  TENTATIVAS.set(ip, lista);
  if (TENTATIVAS.size > 1000) TENTATIVAS.clear();
  return lista.length < 5;
}
export function registarFalha(ip: string) {
  const lista = TENTATIVAS.get(ip) || [];
  lista.push(Date.now());
  TENTATIVAS.set(ip, lista);
}

// Senha legível para credenciais geradas (sem caracteres ambíguos).
export function gerarSenha(): string {
  const letras = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let s = "";
  const b = crypto.randomBytes(12);
  for (let i = 0; i < 12; i++) s += letras[b[i] % letras.length];
  return s;
}
