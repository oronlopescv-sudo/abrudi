// Envio de emails pela API do Resend. Cada envio fica no histórico (email_log) com o
// estado técnico conhecido: aceite pelo fornecedor, falhado, ou não configurado.
import "server-only";
import { q } from "./db";

const API = "https://api.resend.com";

export type Email = { para: string; assunto: string; html: string; texto?: string };
export type ResultadoEnvio = { ok: boolean; motivo?: string };
export type ResultadoLote = { enviados: number; falhas: number; motivo?: string };

function remetente(): string {
  return process.env.RESEND_FROM_EMAIL || "ABRUDI <noreply@abrudi.cv>";
}

export function emailConfigurado(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

async function registar(linhas: { para: string; assunto: string; estado: string; id?: string | null; erro?: string | null }[], tipo: string) {
  if (linhas.length === 0) return;
  const valores: unknown[] = [];
  const marcas = linhas.map((l, i) => {
    valores.push(l.para.slice(0, 200), l.assunto.slice(0, 250), tipo, l.estado, l.id ?? null, l.erro?.slice(0, 500) ?? null);
    const b = i * 6;
    return `($${b + 1}, $${b + 2}, $${b + 3}, $${b + 4}, $${b + 5}, $${b + 6})`;
  });
  try {
    await q(`INSERT INTO email_log (para, assunto, tipo, estado, fornecedor_id, erro) VALUES ${marcas.join(", ")}`, valores);
  } catch (e) {
    console.error("[email] histórico:", (e as Error).message);
  }
}

export async function enviarEmail(email: Email, tipo: string): Promise<ResultadoEnvio> {
  const chave = process.env.RESEND_API_KEY;
  if (!chave) {
    await registar([{ ...email, estado: "nao-configurado" }], tipo);
    return { ok: false, motivo: "sem-chave" };
  }
  try {
    const res = await fetch(`${API}/emails`, {
      method: "POST",
      headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: remetente(), to: [email.para], subject: email.assunto, html: email.html, text: email.texto }),
      signal: AbortSignal.timeout(15000),
    });
    const corpo = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!res.ok) {
      await registar([{ ...email, estado: "falhado", erro: `${res.status} ${corpo.message ?? ""}` }], tipo);
      return { ok: false, motivo: `resend-${res.status}` };
    }
    await registar([{ ...email, estado: "aceite", id: corpo.id }], tipo);
    return { ok: true };
  } catch (e) {
    await registar([{ ...email, estado: "falhado", erro: (e as Error).message }], tipo);
    return { ok: false, motivo: "rede" };
  }
}

/** Envio em lote (até 100 por pedido ao Resend), cada destinatário recebe o seu email. */
export async function enviarLote(emails: Email[], tipo: string): Promise<ResultadoLote> {
  const chave = process.env.RESEND_API_KEY;
  if (emails.length === 0) return { enviados: 0, falhas: 0 };
  if (!chave) {
    await registar(emails.map((e) => ({ ...e, estado: "nao-configurado" })), tipo);
    return { enviados: 0, falhas: emails.length, motivo: "sem-chave" };
  }
  let enviados = 0;
  let falhas = 0;
  let motivo: string | undefined;
  for (let i = 0; i < emails.length; i += 100) {
    const parte = emails.slice(i, i + 100);
    if (i > 0) await new Promise((r) => setTimeout(r, 600)); // limite de pedidos do Resend
    try {
      const res = await fetch(`${API}/emails/batch`, {
        method: "POST",
        headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
        body: JSON.stringify(
          parte.map((e) => ({ from: remetente(), to: [e.para], subject: e.assunto, html: e.html, text: e.texto }))
        ),
        signal: AbortSignal.timeout(30000),
      });
      const corpo = (await res.json().catch(() => ({}))) as { data?: { id: string }[]; message?: string };
      if (!res.ok) {
        falhas += parte.length;
        motivo = `resend-${res.status}`;
        await registar(parte.map((e) => ({ ...e, estado: "falhado", erro: `${res.status} ${corpo.message ?? ""}` })), tipo);
        continue;
      }
      enviados += parte.length;
      await registar(parte.map((e, j) => ({ ...e, estado: "aceite", id: corpo.data?.[j]?.id })), tipo);
    } catch (e) {
      falhas += parte.length;
      motivo = "rede";
      await registar(parte.map((m) => ({ ...m, estado: "falhado", erro: (e as Error).message })), tipo);
    }
  }
  return { enviados, falhas, motivo };
}

/** Texto para mostrar no painel quando um email não seguiu. */
export function explicarFalha(motivo?: string): string {
  if (motivo === "sem-chave") return "o envio de emails não está configurado (falta RESEND_API_KEY)";
  if (motivo === "rede") return "não foi possível contactar o serviço de email";
  if (motivo?.startsWith("resend-")) return `o serviço de email recusou o pedido (${motivo.slice(7)})`;
  return "motivo desconhecido";
}
