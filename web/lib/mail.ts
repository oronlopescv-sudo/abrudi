// Envio de emails via Resend (chave e remetente vêm de env; sem chave, a
// plataforma continua a funcionar — o painel mostra o fallback honesto).
type CredenciaisPayload = {
  email: string;
  nome: string;
  senha: string;
  papel: "admin" | "funcionario";
};

const REMETENTE = process.env.RESEND_FROM_EMAIL || "Plataforma ABRUDI <noreply@xlibertine.com>";

export type ResultadoEmail = { ok: boolean; motivo?: string };

function htmlCredenciais({ nome, email, senha, papel }: CredenciaisPayload): string {
  const papelTexto = papel === "admin" ? "Administrador" : "Funcionário";
  return `<!doctype html><html><body style="font-family:Arial,sans-serif;background:#f4f6f3;padding:24px">
  <div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #dfe7df;border-radius:10px;overflow:hidden">
    <div style="background:#0b4d2c;color:#fff;padding:20px">
      <h1 style="margin:0;font-size:20px">ABRUDI — Materiais de Construção</h1>
      <p style="margin:4px 0 0;font-size:13px;color:#cfe6d6">A tua conta está pronta</p>
    </div>
    <div style="padding:24px;color:#1c2b22">
      <p>Olá <strong>${nome}</strong>,</p>
      <p>Foi criada uma conta de <strong>${papelTexto}</strong> para ti na plataforma ABRUDI. Estas são as tuas credenciais de acesso:</p>
      <div style="background:#f2f7f3;border:1px solid #dfe7df;border-radius:8px;padding:14px;font-size:14px">
        <p style="margin:0 0 8px">Email: <strong>${email}</strong></p>
        <p style="margin:0">Senha: <strong style="font-family:monospace">${senha}</strong></p>
      </div>
      <p style="font-size:13px;color:#4b5f53">Recomenda-se mudar a senha no primeiro uso (Painel → A minha conta, quando disponível).</p>
      <p style="font-size:13px;color:#4b5f53">Se não esperavas esta conta, ignora este email e informa a administração.</p>
    </div>
  </div>
  </body></html>`;
}

export async function enviarCredenciais(payload: CredenciaisPayload): Promise<ResultadoEmail> {
  const chave = process.env.RESEND_API_KEY;
  if (!chave) return { ok: false, motivo: "sem-chave" };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: REMETENTE,
        to: [payload.email],
        subject: "ABRUDI — as tuas credenciais de acesso",
        html: htmlCredenciais(payload),
      }),
    });
    if (!res.ok) return { ok: false, motivo: `resend-${res.status}` };
    return { ok: true };
  } catch (e) {
    return { ok: false, motivo: "rede: " + String((e as Error).message).slice(0, 80) };
  }
}

// Comunicados aos trabalhadores.
function htmlComunicado(titulo: string, texto: string): string {
  const paragrafos = texto
    .split(/\n\s*\n|\n/)
    .filter((p) => p.trim() !== "")
    .map((p) => `<p style="margin:0 0 12px">${p.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</p>`)
    .join("");
  return `<!doctype html><html><body style="font-family:Arial,sans-serif;background:#f4f6f3;padding:24px">
  <div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #dfe7df;border-radius:10px;overflow:hidden">
    <div style="background:#0b4d2c;color:#fff;padding:20px">
      <h1 style="margin:0;font-size:18px">ABRUDI — Comunicado</h1>
    </div>
    <div style="padding:24px;color:#1c2b22">
      <h2 style="margin:0 0 12px;font-size:16px">${titulo.replace(/</g, "&lt;")}</h2>
      ${paragrafos || "<p></p>"}
      <p style="font-size:12px;color:#6b7d70;margin-top:18px">Email automático da plataforma ABRUDI.</p>
    </div>
  </div>
  </body></html>`;
}

export type ResultadoComunicado = { ok: boolean; enviados: number; falhas: number; motivo?: string };

export async function enviarComunicadoTodos(
  destEmails: string[],
  titulo: string,
  texto: string
): Promise<ResultadoComunicado> {
  const chave = process.env.RESEND_API_KEY;
  if (!chave) return { ok: false, enviados: 0, falhas: destEmails.length, motivo: "sem-chave" };
  let enviados = 0;
  let falhas = 0;
  for (const email of destEmails) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: REMETENTE,
          to: [email],
          subject: `ABRUDI — Comunicado: ${titulo}`.slice(0, 120),
          html: htmlComunicado(titulo, texto),
        }),
      });
      res.ok ? enviados++ : falhas++;
    } catch {
      falhas++;
    }
  }
  return { ok: enviados > 0, enviados, falhas };
}
