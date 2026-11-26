import { produtosParaCarrinho } from "@/lib/dados/catalogo";

// Preços e disponibilidade atuais dos produtos do carrinho (fonte: base de dados).
export async function GET(req: Request) {
  const ids = (new URL(req.url).searchParams.get("ids") ?? "")
    .split(",")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0)
    .slice(0, 50);
  try {
    const produtos = await produtosParaCarrinho(ids);
    return Response.json({
      ok: true,
      produtos: produtos.map((p) => ({ id: p.id, nome: p.nome, preco: p.preco, imagem: p.imagem, unidade: p.unidade, stock: p.stock })),
    });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}
