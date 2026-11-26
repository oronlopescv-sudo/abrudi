import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Cabecalho from "@/components/painel/Cabecalho";
import FormProduto from "@/components/painel/FormProduto";
import BotaoAcao from "@/components/ui/BotaoAcao";
import { Icon } from "@/components/Icons";
import { apagarProduto, escolherFotoPrincipal, removerFoto } from "@/app/acoes/admin-catalogo";
import { exigirModulo } from "@/lib/sessao";
import { produtoAdmin, todasCategorias } from "@/lib/dados/catalogo";
import { um, type SP } from "@/lib/params";

export const instant = false;

export default async function EditarProduto({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SP }) {
  const id = Number((await params).id);
  const u = await exigirModulo("produtos", `/admin/produtos/${id}`);
  const sp = await searchParams;
  const [p, categorias] = await Promise.all([Number.isInteger(id) ? produtoAdmin(id) : null, todasCategorias()]);
  if (!p) notFound();
  return (
    <>
      <Cabecalho
        titulo={p.nome}
        sub={p.demo ? "Produto de demonstração (DEMO) — substitua as fotografias e os dados pelos reais, ou apague-o." : undefined}
        acoes={
          <>
            <Link className="btn btn--contorno" href={`/produtos/${p.id}`} target="_blank"><Icon name="eye" /> Ver no site</Link>
            <Link className="btn btn--contorno" href={p.categoriaId ? `/admin/produtos?categoria=${p.categoriaId}` : "/admin/produtos"}>← Voltar</Link>
          </>
        }
      />
      {um(sp.criado) === "1" && <p className="aviso aviso--ok" role="status">Produto criado. Pode acrescentar mais fotografias ou ajustar os dados.</p>}

      <section className="cartao" aria-labelledby="t-fotos">
        <h2 id="t-fotos">Fotografias</h2>
        {p.fotos.length === 0 && !p.imagem ? (
          <p className="vazio-pequeno">Sem fotografias. Use o campo “Acrescentar fotografias” abaixo.</p>
        ) : (
          <ul className="fotos-admin">
            {p.imagem && !p.fotos.some((f) => f.caminho === p.imagem) && (
              <li>
                <Image src={p.imagem} alt={p.imagemAlt ?? ""} width={140} height={110} />
                <span className="tag">Principal</span>
              </li>
            )}
            {p.fotos.map((f) => (
              <li key={f.id}>
                <Image src={f.caminho} alt={f.alt ?? ""} width={140} height={110} />
                {f.caminho === p.imagem ? (
                  <span className="tag">Principal</span>
                ) : (
                  <BotaoAcao acao={escolherFotoPrincipal.bind(null, p.id, f.id)}>Tornar principal</BotaoAcao>
                )}
                <BotaoAcao acao={removerFoto.bind(null, p.id, f.id)} confirmar="Remover esta fotografia?" risco>Remover</BotaoAcao>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="cartao" aria-labelledby="t-dados">
        <h2 id="t-dados">Dados do produto</h2>
        <FormProduto p={p} categorias={categorias} bloquearPreco={u.papel === "armazem"} />
      </section>

      {u.papel !== "armazem" && (
        <section className="cartao cartao--risco" aria-labelledby="t-apagar">
          <h2 id="t-apagar">Apagar produto</h2>
          <p>Prefira arquivar (desmarcar “Ativo”). Apagar remove o produto do catálogo; as encomendas antigas mantêm o nome e o preço.</p>
          <BotaoAcao acao={apagarProduto.bind(null, p.id)} confirmar={`Apagar definitivamente "${p.nome}"?`} risco>Apagar produto</BotaoAcao>
        </section>
      )}
    </>
  );
}
