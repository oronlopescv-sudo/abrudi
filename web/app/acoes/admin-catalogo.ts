"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import {
  adicionarFoto,
  apagarCategoria as apagarCategoriaBd,
  apagarProduto as apagarProdutoBd,
  definirFotoPrincipal,
  gravarCategoria,
  gravarProduto,
  produtoAdmin,
  removerFoto as removerFotoBd,
  slugDe,
} from "@/lib/dados/catalogo";
import { auditar } from "@/lib/dados/auditoria";
import { caminhoImagem, guardarFicheiro, lerUpload } from "@/lib/ficheiros";
import { ipDoPedido } from "@/lib/pedido";
import { autorizado } from "@/lib/sessao";
import { inteiro, marcado, texto, textoOuNull, type EstadoAcao } from "@/lib/formulario";
import { ERROS, ICONES_CATEGORIA } from "@/lib/textos";

const SEM_PERMISSAO = { ok: false, mensagem: ERROS.permissao };

/* ---------- Categorias ---------- */

export async function guardarCategoria(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const u = await autorizado("categorias");
  if (!u) return SEM_PERMISSAO;
  const id = inteiro(fd, "id");
  const nome = texto(fd, "nome", 100);
  const slug = slugDe(texto(fd, "slug", 50) || nome);
  const iconeEscolhido = texto(fd, "icone", 30);
  const icone = (ICONES_CATEGORIA as readonly string[]).includes(iconeEscolhido) ? iconeEscolhido : null;
  if (nome.length < 2) return { ok: false, mensagem: "Indique o nome da categoria." };
  if (!slug) return { ok: false, mensagem: "O identificador só pode ter letras, números e hífenes." };

  const foto = await lerUpload(fd.get("imagem"), "imagem");
  if (!foto.ok) return { ok: false, mensagem: foto.erro };
  try {
    const imagem = foto.ficheiro ? caminhoImagem(await guardarFicheiro(foto.ficheiro, false, u.id)) : null;
    const r = await gravarCategoria(id, { nome, slug, icone, imagem, ordem: inteiro(fd, "ordem") ?? 0, ativo: marcado(fd, "ativo") });
    if (!r.ok) return { ok: false, mensagem: r.erro };
    await auditar(u.id, id ? "categoria.editar" : "categoria.criar", "categoria", r.id, { nome, foto: Boolean(imagem) }, await ipDoPedido());
  } catch (e) {
    console.error("[categoria]", (e as Error).message);
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem: id ? "Categoria atualizada." : "Categoria criada." };
}

export async function apagarCategoria(id: number): Promise<EstadoAcao> {
  const u = await autorizado("categorias");
  if (!u) return SEM_PERMISSAO;
  try {
    const r = await apagarCategoriaBd(id);
    if (!r.ok) return { ok: false, mensagem: r.erro ?? "Não foi possível apagar." };
    await auditar(u.id, "categoria.apagar", "categoria", id, null, await ipDoPedido());
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem: "Categoria apagada." };
}

/* ---------- Produtos ---------- */

function numeroPositivo(fd: FormData, nome: string): number | null | "erro" {
  const bruto = texto(fd, nome, 20);
  if (bruto === "") return null;
  const n = inteiro(fd, nome);
  return n === null || n < 0 ? "erro" : n;
}

export async function guardarProduto(_prev: EstadoAcao, fd: FormData): Promise<EstadoAcao> {
  const u = await autorizado("produtos");
  if (!u) return SEM_PERMISSAO;
  const id = inteiro(fd, "id");
  const nome = texto(fd, "nome", 200);
  const preco = numeroPositivo(fd, "preco");
  const stock = numeroPositivo(fd, "stock");
  const stockMinimo = numeroPositivo(fd, "stock_minimo");
  if (nome.length < 2) return { ok: false, mensagem: "Indique o nome do produto." };
  if (preco === null || preco === "erro") return { ok: false, mensagem: "Indique o preço em escudos (número inteiro, sem casas decimais)." };
  if (stock === "erro" || stockMinimo === "erro") return { ok: false, mensagem: "Stock e stock mínimo têm de ser números inteiros (ou vazios)." };

  // Só o armazém e perfis com produtos podem mexer; o armazém não muda preços de produtos existentes.
  let precoFinal = preco;
  if (u.papel === "armazem" && id) {
    const atual = await produtoAdmin(id);
    if (atual) precoFinal = atual.preco;
  }

  const fotos = fd.getAll("fotos");
  const leituras = [];
  for (const f of fotos.slice(0, 8)) {
    const l = await lerUpload(f, "imagem");
    if (!l.ok) return { ok: false, mensagem: l.erro };
    if (l.ficheiro) leituras.push(l.ficheiro);
  }

  let novoId: number;
  try {
    const r = await gravarProduto(id, {
      nome,
      descricao: textoOuNull(fd, "descricao", 4000),
      meta: textoOuNull(fd, "meta", 100),
      categoriaId: inteiro(fd, "categoria") || null,
      sku: textoOuNull(fd, "sku", 60),
      preco: precoFinal,
      unidade: textoOuNull(fd, "unidade", 40),
      stock,
      stockMinimo,
      ativo: marcado(fd, "ativo"),
      destaque: marcado(fd, "destaque"),
      entregaInfo: textoOuNull(fd, "entrega_info", 200),
      imagemAlt: textoOuNull(fd, "imagem_alt", 200),
    });
    if (!r.ok) return { ok: false, mensagem: r.erro };
    novoId = r.id;
    for (const f of leituras) {
      const fid = await guardarFicheiro(f, false, u.id);
      await adicionarFoto(novoId, caminhoImagem(fid), textoOuNull(fd, "imagem_alt", 200) ?? nome);
    }
    await auditar(u.id, id ? "produto.editar" : "produto.criar", "produto", novoId, { nome, preco: precoFinal, fotos: leituras.length }, await ipDoPedido());
  } catch (e) {
    console.error("[produto]", (e as Error).message);
    return { ok: false, mensagem: ERROS.bd };
  }
  if (!id) redirect(`/admin/produtos/${novoId}?criado=1`);
  refresh();
  return { ok: true, mensagem: leituras.length ? `Produto guardado com ${leituras.length} fotografia(s) nova(s).` : "Produto guardado." };
}

export async function apagarProduto(id: number): Promise<EstadoAcao> {
  const u = await autorizado("produtos");
  if (!u || u.papel === "armazem") return SEM_PERMISSAO;
  try {
    await apagarProdutoBd(id);
    await auditar(u.id, "produto.apagar", "produto", id, null, await ipDoPedido());
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
  redirect("/admin/produtos?apagado=1");
}

export async function removerFoto(produtoId: number, fotoId: number): Promise<EstadoAcao> {
  const u = await autorizado("produtos");
  if (!u) return SEM_PERMISSAO;
  try {
    await removerFotoBd(produtoId, fotoId);
    await auditar(u.id, "produto.foto", "produto", produtoId, { removida: fotoId }, await ipDoPedido());
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem: "Fotografia removida." };
}

export async function escolherFotoPrincipal(produtoId: number, fotoId: number): Promise<EstadoAcao> {
  const u = await autorizado("produtos");
  if (!u) return SEM_PERMISSAO;
  try {
    await definirFotoPrincipal(produtoId, fotoId);
    await auditar(u.id, "produto.foto", "produto", produtoId, { principal: fotoId }, await ipDoPedido());
  } catch {
    return { ok: false, mensagem: ERROS.bd };
  }
  refresh();
  return { ok: true, mensagem: "Fotografia principal atualizada." };
}
