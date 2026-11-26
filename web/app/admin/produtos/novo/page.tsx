import Link from "next/link";
import Cabecalho from "@/components/painel/Cabecalho";
import FormProduto from "@/components/painel/FormProduto";
import { exigirModulo } from "@/lib/sessao";
import { todasCategorias } from "@/lib/dados/catalogo";
import { um, type SP } from "@/lib/params";

export const instant = false;

export default async function NovoProduto({ searchParams }: { searchParams: SP }) {
  await exigirModulo("produtos", "/admin/produtos/novo");
  const sp = await searchParams;
  const categorias = await todasCategorias();
  const inicial = Number(um(sp.categoria)) || undefined;
  const cat = categorias.find((c) => c.id === inicial);
  return (
    <>
      <Cabecalho titulo={cat ? `Novo produto em "${cat.nome}"` : "Novo produto"} acoes={<Link className="btn btn--contorno" href={cat ? `/admin/produtos?categoria=${cat.id}` : "/admin/produtos"}>← Voltar</Link>} />
      {categorias.length === 0 && (
        <p className="aviso aviso--info">Ainda não há categorias. <Link href="/admin/categorias">Crie primeiro uma categoria</Link>.</p>
      )}
      <section className="cartao">
        <FormProduto categorias={categorias} categoriaInicial={inicial} />
      </section>
    </>
  );
}
