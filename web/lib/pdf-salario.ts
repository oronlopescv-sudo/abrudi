import { PDFDocument, rgb } from "pdf-lib";

/** Gera PDF de ficha de salário. */
export async function gerarPdfSalario(params: {
  nomeEmpresa: string;
  funcionario: { nome: string; cargo: string; numero_id: string };
  periodo: string; // "2026-11"
  dados: {
    bruto_cve: number;
    horas_normais: number;
    horas_extraordinarias: number;
    premios_cve: number;
    subsidios_cve: number;
    cotizacoes_cve: number;
    retencao_fonte_cve: number;
    outro_desconto_cve: number;
    outro_desconto_descricao: string | null;
    liquido_cve: number;
  };
  faltas: { data: string; tipo: string; dias: number }[];
  notas: string | null;
}): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]); // A4
  const { width, height } = page.getSize();

  // Cores
  const black = rgb(0, 0, 0);
  const cinza = rgb(0.4, 0.4, 0.4);
  const cinza_claro = rgb(0.95, 0.95, 0.95);

  // Fonte
  const fontName = await doc.embedFont("Helvetica");
  const fontBold = await doc.embedFont("Helvetica-Bold");

  let y = height - 40;

  // Cabeçalho
  page.drawText(params.nomeEmpresa.toUpperCase(), {
    x: 40,
    y,
    size: 18,
    font: fontBold,
    color: black,
  });
  y -= 8;
  page.drawText("Ficha de Salário", {
    x: 40,
    y,
    size: 14,
    font: fontBold,
    color: cinza,
  });

  y -= 25;
  const mesAno = new Date(`${params.periodo}-01`).toLocaleDateString("pt-PT", {
    month: "long",
    year: "numeric",
  });

  // Período
  page.drawText(`Período: ${mesAno.charAt(0).toUpperCase() + mesAno.slice(1)}`, {
    x: 40,
    y,
    size: 10,
    font: fontName,
    color: cinza,
  });

  y -= 20;

  // Dados do funcionário
  const coluna1 = 40;
  const coluna2 = 300;
  const col_width = 100;

  const drawLabel = (label: string, value: string, x: number, y: number, bold = false) => {
    page.drawText(label, {
      x,
      y,
      size: 9,
      font: fontName,
      color: cinza,
    });
    page.drawText(value, {
      x,
      y: y - 10,
      size: 10,
      font: bold ? fontBold : fontName,
      color: black,
    });
  };

  drawLabel("Funcionário", params.funcionario.nome, coluna1, y);
  drawLabel("Cargo", params.funcionario.cargo, coluna2, y);
  y -= 25;
  drawLabel("Nº Colaborador", params.funcionario.numero_id, coluna1, y);

  y -= 25;

  // Seção de Remuneração
  page.drawText("REMUNERAÇÃO", {
    x: 40,
    y,
    size: 11,
    font: fontBold,
    color: black,
  });

  y -= 15;

  // Tabela de remuneração
  const linhas_remuneracao = [
    ["Salário Bruto", formatarCVE(params.dados.bruto_cve)],
    [`Horas Normais (${params.dados.horas_normais})`, ""],
    [`Horas Extraordinárias (${params.dados.horas_extraordinarias})`, ""],
  ];

  if (params.dados.premios_cve > 0)
    linhas_remuneracao.push(["Prémios", formatarCVE(params.dados.premios_cve)]);
  if (params.dados.subsidios_cve > 0)
    linhas_remuneracao.push(["Subsídios", formatarCVE(params.dados.subsidios_cve)]);

  for (const [label, valor] of linhas_remuneracao) {
    page.drawText(label, { x: coluna1, y, size: 9, font: fontName, color: black });
    if (valor) page.drawText(valor, { x: 460, y, size: 9, font: fontName, color: black });
    y -= 12;
  }

  y -= 10;

  // Seção de Descontos
  page.drawText("DESCONTOS E CONTRIBUIÇÕES", {
    x: 40,
    y,
    size: 11,
    font: fontBold,
    color: black,
  });

  y -= 15;

  const linhas_descontos = [];
  if (params.dados.cotizacoes_cve > 0)
    linhas_descontos.push(["Cotizações Sociais", formatarCVE(params.dados.cotizacoes_cve)]);
  if (params.dados.retencao_fonte_cve > 0)
    linhas_descontos.push(["Retenção na Fonte (IRS)", formatarCVE(params.dados.retencao_fonte_cve)]);
  if (params.dados.outro_desconto_cve > 0) {
    const desc = params.dados.outro_desconto_descricao || "Outro Desconto";
    linhas_descontos.push([desc, formatarCVE(params.dados.outro_desconto_cve)]);
  }

  for (const [label, valor] of linhas_descontos) {
    page.drawText(label, { x: coluna1, y, size: 9, font: fontName, color: black });
    page.drawText(valor, { x: 460, y, size: 9, font: fontName, color: black });
    y -= 12;
  }

  y -= 15;

  // Resultado final - desenhar caixa com fundo cinzento
  page.drawRectangle({
    x: coluna1 - 5,
    y: y - 25,
    width: 520,
    height: 25,
    borderColor: cinza,
    borderWidth: 1,
    color: cinza_claro,
  });

  page.drawText("SALÁRIO LÍQUIDO", {
    x: coluna1,
    y: y - 10,
    size: 11,
    font: fontBold,
    color: black,
  });
  page.drawText(formatarCVE(params.dados.liquido_cve), {
    x: 460,
    y: y - 10,
    size: 12,
    font: fontBold,
    color: rgb(0, 0.5, 0),
  });

  y -= 40;

  // Faltas (se houver)
  if (params.faltas.length > 0) {
    page.drawText("REGISTO DE FALTAS/AUSÊNCIAS", {
      x: 40,
      y,
      size: 11,
      font: fontBold,
      color: black,
    });
    y -= 15;

    for (const falta of params.faltas.slice(0, 5)) {
      const data = new Date(`${falta.data}T00:00:00`).toLocaleDateString("pt-PT");
      page.drawText(`${data} - ${falta.tipo}`, {
        x: coluna1,
        y,
        size: 9,
        font: fontName,
        color: cinza,
      });
      y -= 12;
    }

    if (params.faltas.length > 5) {
      page.drawText(`... e mais ${params.faltas.length - 5} registo(s)`, {
        x: coluna1,
        y,
        size: 8,
        font: fontName,
        color: cinza,
      });
      y -= 12;
    }

    y -= 10;
  }

  // Notas (se houver)
  if (params.notas) {
    page.drawText("NOTAS", {
      x: 40,
      y,
      size: 10,
      font: fontBold,
      color: black,
    });
    y -= 12;

    const linhas_notas = params.notas.split("\n");
    for (const linha of linhas_notas.slice(0, 3)) {
      page.drawText(linha, {
        x: coluna1,
        y,
        size: 8,
        font: fontName,
        color: cinza,
      });
      y -= 10;
    }

    y -= 10;
  }

  // Rodapé
  page.drawText(`Gerado automaticamente em ${new Date().toLocaleDateString("pt-PT")}`, {
    x: 40,
    y: 20,
    size: 8,
    font: fontName,
    color: rgb(0.7, 0.7, 0.7),
  });

  return await doc.save();
}

function formatarCVE(centavos: number): string {
  const cve = centavos / 100;
  return new Intl.NumberFormat("pt-CV", {
    style: "currency",
    currency: "CVE",
    minimumFractionDigits: 2,
  }).format(cve);
}
