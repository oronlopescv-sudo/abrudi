import Image from "next/image";
import Link from "next/link";
import Cabecalho from "@/components/painel/Cabecalho";
import Formulario from "@/components/ui/Formulario";
import BotaoAcao from "@/components/ui/BotaoAcao";
import { Icon } from "@/components/Icons";
import { apagarCategoria, guardarCategoria } from "@/app/acoes/admin-catalogo";
import { exigirModulo } from "@/lib/sessao";
import { todasCategorias, type Categoria } from "@/lib/dados/catalogo";
import { descricaoUpload } from "@/lib/ficheiros";
import { pode } from "@/lib/permissoes";
import { ICONES_CATEGORIA } from "@/lib/textos";
import { um, type SP } from "@/lib/params";

export const instant = false;

function CamposCategoria({ c, sufixo }: { c?: Categoria; sufixo: string }) {
  return (
    <div className="grelha-campos">
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="campo">
        <label htmlFor={`cn-${sufixo}`}>Nome da categoria *</label>
        <input id={`cn-${sufixo}`} name="nome" defaultValue={c?.nome} required placeholder="Ex.: Cimento e argamassas" />
      </div>
      <div className="campo">
        <label htmlFor={`cs-${sufixo}`}>Identificador no endereço</label>
        <input id={`cs-${sufixo}`} name="slug" defaultValue={c?.slug} placeholder="gerado a partir do nome" />
      </div>
      <div className="campo">
        <label htmlFor={`ci-${sufixo}`}>Ícone</label>
        <select id={`ci-${sufixo}`} name="icone" defaultValue={c?.icone ?? ""}>
          <option value="">Sem ícone</option>
          {ICONES_CATEGORIA.map((i) => (<option key={i} value={i}>{i}</option>))}
        </select>
      </div>
      <div className="campo">
        <label htmlFor={`co-${sufixo}`}>Ordem no site</label>
        <input id={`co-${sufixo}`} name="ordem" type="number" inputMode="numeric" defaultValue={c?.ordem ?? 0} />
      </div>
      <div className="campo campo--largo">
        <label htmlFor={`cf-${sufixo}`}>Fotografia da categoria</label>
        <input id={`cf-${sufixo}`} name="imagem" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby={`cf-${sufixo}-ajuda`} />
        <small id={`cf-${sufixo}-ajuda`} className="campo__ajuda">{descricaoUpload("imagem")}.{c?.imagem ? " Escolha uma nova só se quiser substituir a atual." : ""}</small>
      </div>
      <label className="caixa"><input type="checkbox" name="ativo" defaultChecked={c ? c.ativo : true} /> Visível no site</label>
    </div>
  );
}

export default async function Categorias({ searchParams }: { searchParams: SP }) {
  const u = await exigirModulo("categorias", "/admin/categorias");
  const sp = await searchParams;
  const categorias = await todasCategorias();
  const editar = categorias.find((c) => c.id === Number(um(sp.editar)));
  const podeProdutos = pode(u.papel, "produtos");

  return (
    <>
      <Cabecalho titulo="Categorias" sub="1) Crie a categoria · 2) Entre nela e adicione os produtos com características e fotografias." />

      <section className="cartao" id="form-categoria" aria-labelledby="t-cat-form">
        <h2 id="t-cat-form">{editar ? `Editar: ${editar.nome}` : "Nova categoria"}</h2>
        <Formulario key={editar?.id ?? "nova"} acao={guardarCategoria} botao={editar ? "Guardar alterações" : "Criar categoria"} limparAoGuardar={!editar}
          extraBotoes={editar ? <Link className="btn btn--contorno" href="/admin/categorias">Cancelar edição</Link> : undefined}>
          <CamposCategoria c={editar} sufixo={editar ? String(editar.id) : "nova"} />
        </Formulario>
      </section>

      <section className="cartao" aria-labelledby="t-cat-lista">
        <h2 id="t-cat-lista">Categorias ({categorias.length})</h2>
        {categorias.length === 0 ? (
          <p className="vazio-pequeno">Ainda não há categorias. Crie a primeira acima.</p>
        ) : (
          <ul className="lista-cartoes">
            {categorias.map((c) => (
              <li key={c.id} className="item-cat" data-categoria={c.slug}>
                <div className="item-cat__img">
                  {c.imagem ? <Image src={c.imagem} alt="" width={96} height={72} /> : <Icon name={c.icone ?? "tag"} />}
                </div>
                <div className="item-cat__texto">
                  <strong>{c.nome}</strong>
                  <span>{c.produtos ?? 0} produto(s) · ordem {c.ordem} · {c.ativo ? "visível" : <em>oculta</em>}</span>
                </div>
                <div className="item-cat__acoes">
                  {podeProdutos && (
                    <>
                      <Link className="btn btn--pequeno btn--primary" href={`/admin/produtos/novo?categoria=${c.id}`}><Icon name="plus" /> Adicionar produto</Link>
                      <Link className="btn btn--pequeno btn--neutro" href={`/admin/produtos?categoria=${c.id}`}>Ver produtos</Link>
                    </>
                  )}
                  <Link className="btn btn--pequeno btn--neutro" href={`/admin/categorias?editar=${c.id}#form-categoria`}><Icon name="edit" /> Editar</Link>
                  <BotaoAcao acao={apagarCategoria.bind(null, c.id)} confirmar={`Apagar a categoria "${c.nome}"?`} risco>Apagar</BotaoAcao>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
