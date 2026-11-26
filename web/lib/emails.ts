// Modelos de email em português, com o logótipo na versão positiva (PROMPT §10).
import "server-only";
import { formatCve, dataHora, mesAno } from "./formatos";
import { ESTADOS_ENCOMENDA, METODOS_ENTREGA, type EstadoEncomenda } from "./textos";
import type { Email } from "./mail";

export function esc(texto: string | null | undefined): string {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function paragrafos(texto: string): string {
  return texto
    .split(/\n\s*\n|\n/)
    .filter((p) => p.trim() !== "")
    .map((p) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.55">${esc(p)}</p>`)
    .join("");
}

type Modelo = {
  base: string;
  titulo: string;
  corpo: string;
  botao?: { texto: string; url: string };
  rodape?: string;
};

function layout({ base, titulo, corpo, botao, rodape }: Modelo): string {
  const btn = botao
    ? `<p style="margin:22px 0 8px"><a href="${esc(botao.url)}" style="display:inline-block;background:#10863C;color:#ffffff;text-decoration:none;font-weight:bold;padding:13px 24px;border-radius:8px">${esc(botao.texto)}</a></p>`
    : "";
  return `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(titulo)}</title></head>
<body style="margin:0;background:#F2F5F3;font-family:Arial,Helvetica,sans-serif;color:#18251E">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F2F5F3;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid #DCE5E0;border-radius:10px;overflow:hidden">
<tr><td style="padding:22px 28px;border-bottom:4px solid #01532D"><img src="${esc(base)}/logo/logo-positiva.png" width="150" alt="ABRUDI – Materiais de Construção" style="display:block;border:0;max-width:150px;height:auto"></td></tr>
<tr><td style="padding:26px 28px 10px">
<h1 style="margin:0 0 16px;font-size:21px;line-height:1.3;color:#01532D">${esc(titulo)}</h1>
${corpo}${btn}
</td></tr>
<tr><td style="padding:16px 28px 24px;font-size:12px;line-height:1.5;color:#55645B;border-top:1px solid #DCE5E0">${rodape ?? "Email automático da plataforma ABRUDI – Materiais de Construção, Mindelo, São Vicente, Cabo Verde."}</td></tr>
</table></td></tr></table></body></html>`;
}

function tabela(linhas: [string, string][]): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:6px 0 16px;border-collapse:collapse;font-size:14px">${linhas
    .map(
      ([a, b]) =>
        `<tr><td style="padding:7px 10px;border:1px solid #DCE5E0;background:#F2F5F3;font-weight:bold;width:40%">${esc(a)}</td><td style="padding:7px 10px;border:1px solid #DCE5E0">${esc(b)}</td></tr>`
    )
    .join("")}</table>`;
}

export function emailRegisto(base: string, nome: string, para: string): Email {
  return {
    para,
    assunto: "ABRUDI — conta criada",
    html: layout({
      base,
      titulo: "A sua conta foi criada",
      corpo: paragrafos(`Olá ${nome},\nA sua conta de cliente na ABRUDI está ativa. Pode acompanhar as suas encomendas e documentos na sua área pessoal.`),
      botao: { texto: "Abrir a minha área", url: `${base}/conta` },
    }),
  };
}

export function emailRecuperacao(base: string, nome: string, para: string, link: string): Email {
  return {
    para,
    assunto: "ABRUDI — recuperar palavra-passe",
    html: layout({
      base,
      titulo: "Recuperar palavra-passe",
      corpo: paragrafos(
        `Olá ${nome},\nRecebemos um pedido para definir uma nova palavra-passe. O link é válido durante 1 hora e só pode ser usado uma vez.\nSe não fez este pedido, ignore este email: a sua palavra-passe não muda.`
      ),
      botao: { texto: "Definir nova palavra-passe", url: link },
    }),
  };
}

export function emailCredenciais(base: string, nome: string, para: string, senha: string, papel: string): Email {
  return {
    para,
    assunto: "ABRUDI — credenciais de acesso",
    html: layout({
      base,
      titulo: "A sua conta está pronta",
      corpo:
        paragrafos(`Olá ${nome},\nFoi criada uma conta (${papel}) para si na plataforma ABRUDI.`) +
        tabela([
          ["Email", para],
          ["Palavra-passe provisória", senha],
        ]) +
        paragrafos("Por segurança, altere a palavra-passe no primeiro acesso, na página Perfil."),
      botao: { texto: "Entrar na plataforma", url: `${base}/entrar` },
    }),
  };
}

type ResumoEncomenda = {
  numero: string;
  nome: string;
  telefone: string;
  email: string | null;
  metodo: "entrega" | "recolha";
  morada: string | null;
  notas: string | null;
  subtotal_cve: number;
  entrega_cve: number;
  total_cve: number;
  itens: { nome: string; quantidade: number; preco_cve: number; total_cve: number }[];
};

function tabelaItens(e: ResumoEncomenda): string {
  const linhas = e.itens
    .map(
      (i) =>
        `<tr><td style="padding:7px 10px;border:1px solid #DCE5E0">${esc(i.nome)}</td><td style="padding:7px 10px;border:1px solid #DCE5E0;text-align:center">${i.quantidade}</td><td style="padding:7px 10px;border:1px solid #DCE5E0;text-align:right;white-space:nowrap">${esc(formatCve(i.total_cve))}</td></tr>`
    )
    .join("");
  const entrega = e.entrega_cve > 0 ? `<tr><td colspan="2" style="padding:7px 10px;border:1px solid #DCE5E0">Entrega</td><td style="padding:7px 10px;border:1px solid #DCE5E0;text-align:right">${esc(formatCve(e.entrega_cve))}</td></tr>` : "";
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:6px 0 16px;border-collapse:collapse;font-size:14px">
<tr><th style="padding:7px 10px;border:1px solid #DCE5E0;background:#F2F5F3;text-align:left">Produto</th><th style="padding:7px 10px;border:1px solid #DCE5E0;background:#F2F5F3">Qtd.</th><th style="padding:7px 10px;border:1px solid #DCE5E0;background:#F2F5F3;text-align:right">Total</th></tr>
${linhas}${entrega}
<tr><td colspan="2" style="padding:7px 10px;border:1px solid #DCE5E0;font-weight:bold">Total</td><td style="padding:7px 10px;border:1px solid #DCE5E0;text-align:right;font-weight:bold;white-space:nowrap">${esc(formatCve(e.total_cve))}</td></tr></table>`;
}

export function emailEncomendaCliente(base: string, e: ResumoEncomenda, link: string, pagamento: string): Email {
  return {
    para: e.email ?? "",
    assunto: `ABRUDI — encomenda ${e.numero} recebida`,
    html: layout({
      base,
      titulo: `Encomenda ${e.numero} recebida`,
      corpo:
        paragrafos(`Olá ${e.nome},\nRecebemos a sua encomenda. A ABRUDI vai confirmá-la e contactá-lo pelo telefone ${e.telefone}.`) +
        tabelaItens(e) +
        tabela([
          ["Método", METODOS_ENTREGA[e.metodo]],
          ...(e.metodo === "entrega" && e.morada ? ([["Morada", e.morada]] as [string, string][]) : []),
          ["Pagamento", pagamento],
        ]),
      botao: { texto: "Acompanhar a encomenda", url: link },
    }),
  };
}

export function emailEncomendaEmpresa(base: string, para: string, e: ResumoEncomenda, linkPainel: string): Email {
  return {
    para,
    assunto: `Nova encomenda ${e.numero} — ${e.nome}`,
    html: layout({
      base,
      titulo: `Nova encomenda ${e.numero}`,
      corpo:
        tabela([
          ["Cliente", e.nome],
          ["Telefone", e.telefone],
          ["Email", e.email ?? "—"],
          ["Método", METODOS_ENTREGA[e.metodo]],
          ["Morada", e.morada ?? "—"],
          ["Notas", e.notas ?? "—"],
        ]) + tabelaItens(e),
      botao: { texto: "Abrir no painel", url: linkPainel },
    }),
  };
}

export function emailEstadoEncomenda(base: string, para: string, nome: string, numero: string, estado: EstadoEncomenda, nota: string | null, link: string): Email {
  return {
    para,
    assunto: `ABRUDI — encomenda ${numero}: ${ESTADOS_ENCOMENDA[estado]}`,
    html: layout({
      base,
      titulo: `Encomenda ${numero}`,
      corpo:
        paragrafos(`Olá ${nome},\nO estado da sua encomenda mudou para: ${ESTADOS_ENCOMENDA[estado]}.`) +
        (nota ? paragrafos(`Nota da ABRUDI: ${nota}`) : ""),
      botao: { texto: "Ver a encomenda", url: link },
    }),
  };
}

export function emailNovaMensagemEmpresa(base: string, para: string, m: { tipo: string; nome: string; email: string; telefone: string | null; assunto: string; texto: string }): Email {
  return {
    para,
    assunto: `Nova mensagem (${m.tipo}): ${m.assunto}`.slice(0, 200),
    html: layout({
      base,
      titulo: "Nova mensagem no site",
      corpo:
        tabela([
          ["Tipo", m.tipo],
          ["Nome", m.nome],
          ["Email", m.email],
          ["Telefone", m.telefone ?? "—"],
          ["Assunto", m.assunto],
        ]) + paragrafos(m.texto),
      botao: { texto: "Responder no painel", url: `${base}/admin/mensagens` },
    }),
  };
}

export function emailRespostaMensagem(base: string, para: string, nome: string, assunto: string, resposta: string): Email {
  return {
    para,
    assunto: `Re: ${assunto}`.slice(0, 200),
    html: layout({ base, titulo: `Resposta: ${assunto}`, corpo: paragrafos(`Olá ${nome},\n${resposta}`) }),
  };
}

export function emailNovoDocumento(base: string, para: string, nome: string, titulo: string, area: string): Email {
  return {
    para,
    assunto: "ABRUDI — novo documento disponível",
    html: layout({
      base,
      titulo: "Novo documento disponível",
      corpo: paragrafos(`Olá ${nome},\nO documento "${titulo}" está disponível na sua área privada. Por confidencialidade, não segue anexado a este email.`),
      botao: { texto: "Abrir os meus documentos", url: `${base}${area}` },
    }),
  };
}

export function emailNovoRecibo(base: string, para: string, nome: string, periodo: string): Email {
  return {
    para,
    assunto: `ABRUDI — folha de salário de ${mesAno(periodo)}`,
    html: layout({
      base,
      titulo: "Folha de salário disponível",
      corpo: paragrafos(
        `Olá ${nome},\nA sua folha de salário de ${mesAno(periodo)} já está disponível no Portal do Funcionário.\nPor motivos de confidencialidade, o documento não segue anexado a este email. Inicie sessão no portal para o consultar.`
      ),
      botao: { texto: "Abrir as minhas folhas de salário", url: `${base}/funcionario/recibos` },
      rodape: `Disponibilizada em ${esc(dataHora(new Date()))}. Se não reconhece este email, contacte os serviços administrativos da ABRUDI.`,
    }),
  };
}

export function emailComunicado(base: string, para: string, titulo: string, texto: string): Email {
  return {
    para,
    assunto: `ABRUDI — Comunicado: ${titulo}`.slice(0, 200),
    html: layout({ base, titulo, corpo: paragrafos(texto), botao: { texto: "Abrir o portal", url: `${base}/funcionario/comunicados` } }),
  };
}

export function emailCampanha(
  base: string,
  para: string,
  assunto: string,
  texto: string,
  linkCancelar: string,
  anuncio?: { imagem: string | null; url: string | null; botao: string | null }
): Email {
  const img = anuncio?.imagem
    ? `<p style="margin:0 0 16px"><img src="${esc(anuncio.imagem.startsWith("http") ? anuncio.imagem : base + anuncio.imagem)}" alt="" width="540" style="display:block;width:100%;max-width:540px;height:auto;border-radius:8px"></p>`
    : "";
  return {
    para,
    assunto,
    html: layout({
      base,
      titulo: assunto,
      corpo: img + paragrafos(texto),
      botao: anuncio?.url ? { texto: anuncio.botao || "Saber mais", url: anuncio.url.startsWith("http") ? anuncio.url : base + anuncio.url } : { texto: "Ver o catálogo", url: `${base}/produtos` },
      rodape: `Recebe este email porque aceitou receber novidades da ABRUDI. <a href="${esc(linkCancelar)}" style="color:#01532D">Deixar de receber</a>.`,
    }),
  };
}
