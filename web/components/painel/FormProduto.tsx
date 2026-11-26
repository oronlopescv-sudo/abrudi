import Formulario from "../ui/Formulario";
import { guardarProduto } from "@/app/acoes/admin-catalogo";
import { descricaoUpload } from "@/lib/ficheiros";
import type { Categoria, Produto } from "@/lib/dados/catalogo";

/* Ordem do formulário igual ao trabalho do administrador:
   categoria → nome → características → preço → fotografias → opções. */
export default function FormProduto({ p, categorias, categoriaInicial, bloquearPreco }: { p?: Produto; categorias: Categoria[]; categoriaInicial?: number; bloquearPreco?: boolean }) {
  return (
    <Formulario acao={guardarProduto} botao={p ? "Guardar produto" : "Criar produto"} botaoPendente="A guardar e a enviar fotografias…">
      {p && <input type="hidden" name="id" value={p.id} />}
      <div className="grelha-campos">
        <div className="campo">
          <label htmlFor="p-categoria">Categoria *</label>
          <select id="p-categoria" name="categoria" defaultValue={p?.categoriaId ?? categoriaInicial ?? ""} required>
            <option value="">Sem categoria</option>
            {categorias.map((c) => (<option key={c.id} value={c.id}>{c.nome}{c.ativo ? "" : " (oculta)"}</option>))}
          </select>
        </div>
        <div className="campo">
          <label htmlFor="p-nome">Nome do produto *</label>
          <input id="p-nome" name="nome" defaultValue={p?.nome} required placeholder="Ex.: Cimento Portland" />
        </div>
        <div className="campo">
          <label htmlFor="p-meta">Característica principal</label>
          <input id="p-meta" name="meta" defaultValue={p?.meta ?? ""} placeholder="Ex.: Saco de 50 kg" aria-describedby="p-meta-ajuda" />
          <small id="p-meta-ajuda" className="campo__ajuda">Aparece no cartão do produto.</small>
        </div>
        <div className="campo">
          <label htmlFor="p-preco">Preço (CVE) *</label>
          <input id="p-preco" name="preco" type="number" inputMode="numeric" min={0} step={1} defaultValue={p?.preco} required readOnly={bloquearPreco} aria-describedby="p-preco-ajuda" />
          <small id="p-preco-ajuda" className="campo__ajuda">{bloquearPreco ? "O perfil Armazém não altera preços." : "Em escudos, sem casas decimais."}</small>
        </div>
        <div className="campo campo--largo">
          <label htmlFor="p-descricao">Características e descrição</label>
          <textarea id="p-descricao" name="descricao" rows={5} defaultValue={p?.descricao ?? ""} placeholder={"Uma característica por linha, por exemplo:\nResistência 42,5 R\nIdeal para betão e argamassas"} />
        </div>
        <div className="campo">
          <label htmlFor="p-unidade">Unidade de venda</label>
          <input id="p-unidade" name="unidade" defaultValue={p?.unidade ?? ""} placeholder="saco, unidade, caixa, metro…" />
        </div>
        <div className="campo">
          <label htmlFor="p-sku">Referência (SKU)</label>
          <input id="p-sku" name="sku" defaultValue={p?.sku ?? ""} placeholder="Única, opcional" />
        </div>
        <div className="campo campo--largo">
          <label htmlFor="p-fotos">{p ? "Acrescentar fotografias" : "Fotografias"}</label>
          <input id="p-fotos" name="fotos" type="file" accept="image/jpeg,image/png,image/webp" multiple aria-describedby="p-fotos-ajuda" />
          <small id="p-fotos-ajuda" className="campo__ajuda">Até 8 de cada vez; {descricaoUpload("imagem")}. A primeira fica como principal.</small>
        </div>
        <div className="campo campo--largo">
          <label htmlFor="p-alt">Texto alternativo das fotografias</label>
          <input id="p-alt" name="imagem_alt" defaultValue={p?.imagemAlt ?? ""} placeholder="Descreva a fotografia para quem não a vê. Ex.: Saco de cimento cinzento" />
        </div>
        <div className="campo">
          <label htmlFor="p-stock">Stock (vazio = sem controlo)</label>
          <input id="p-stock" name="stock" type="number" inputMode="numeric" min={0} defaultValue={p?.stock ?? ""} />
        </div>
        <div className="campo">
          <label htmlFor="p-stockmin">Alerta de stock a partir de</label>
          <input id="p-stockmin" name="stock_minimo" type="number" inputMode="numeric" min={0} defaultValue={p?.stockMinimo ?? ""} />
        </div>
        <div className="campo campo--largo">
          <label htmlFor="p-entrega">Informação de entrega ou recolha</label>
          <input id="p-entrega" name="entrega_info" defaultValue={p?.entregaInfo ?? ""} placeholder="Ex.: Recolha na loja; entrega a combinar" />
        </div>
        <label className="caixa"><input type="checkbox" name="ativo" defaultChecked={p ? p.ativo : true} /> Ativo (visível no catálogo)</label>
        <label className="caixa"><input type="checkbox" name="destaque" defaultChecked={p?.destaque ?? false} /> Mostrar em “Produtos em destaque” na página inicial</label>
      </div>
    </Formulario>
  );
}
