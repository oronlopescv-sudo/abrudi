import Image from "next/image";
import Link from "next/link";
import Cabecalho from "@/components/painel/Cabecalho";
import Formulario from "@/components/ui/Formulario";
import BotaoAcao from "@/components/ui/BotaoAcao";
import { apagarAnuncio, enviarCampanha, guardarAnuncio } from "@/app/acoes/admin-publicidade";
import { exigirModulo } from "@/lib/sessao";
import { destinatariosPublicidade, listarCampanhas, listarSubscritores, todosAnuncios, type Anuncio } from "@/lib/dados/publicidade";
import { descricaoUpload } from "@/lib/ficheiros";
import { emailConfigurado } from "@/lib/mail";
import { dataCurta, dataHora } from "@/lib/formatos";
import { um, type SP } from "@/lib/params";

export const instant = false;

function CamposAnuncio({ a }: { a?: Anuncio }) {
  const s = a ? String(a.id) : "novo";
  return (
    <div className="grelha-campos">
      {a && <input type="hidden" name="id" value={a.id} />}
      <div className="campo campo--largo"><label htmlFor={`an-t-${s}`}>Título *</label><input id={`an-t-${s}`} name="titulo" defaultValue={a?.titulo} required placeholder="Ex.: Promoção de cimento esta semana" /></div>
      <div className="campo campo--largo"><label htmlFor={`an-x-${s}`}>Texto</label><textarea id={`an-x-${s}`} name="texto" rows={3} defaultValue={a?.texto ?? ""} /></div>
      <div className="campo"><label htmlFor={`an-u-${s}`}>Link do botão</label><input id={`an-u-${s}`} name="url" defaultValue={a?.url ?? ""} placeholder="/produtos?categoria=argamassas" /></div>
      <div className="campo"><label htmlFor={`an-b-${s}`}>Texto do botão</label><input id={`an-b-${s}`} name="botao" defaultValue={a?.botao_texto ?? ""} placeholder="Ver promoção" /></div>
      <div className="campo"><label htmlFor={`an-i-${s}`}>Início</label><input id={`an-i-${s}`} name="inicio" type="date" defaultValue={a?.inicio ?? ""} /></div>
      <div className="campo"><label htmlFor={`an-f-${s}`}>Fim</label><input id={`an-f-${s}`} name="fim" type="date" defaultValue={a?.fim ?? ""} /></div>
      <div className="campo campo--largo">
        <label htmlFor={`an-img-${s}`}>Imagem</label>
        <input id={`an-img-${s}`} name="imagem" type="file" accept="image/jpeg,image/png,image/webp" />
        <small className="campo__ajuda">{descricaoUpload("imagem")}. Formato largo (ex.: 1200×600) fica melhor.</small>
      </div>
      <label className="caixa"><input type="checkbox" name="ativo" defaultChecked={a ? a.ativo : true} /> Mostrar a quem abrir o site</label>
    </div>
  );
}

export default async function Publicidade({ searchParams }: { searchParams: SP }) {
  await exigirModulo("publicidade", "/admin/publicidade");
  const sp = await searchParams;
  const [anuncios, campanhas, destinatarios, subscritores] = await Promise.all([todosAnuncios(), listarCampanhas(), destinatariosPublicidade(), listarSubscritores()]);
  const editar = anuncios.find((a) => a.id === Number(um(sp.editar)));
  const ativo = anuncios.find((a) => a.ativo);
  const textoWhats = ativo ? `${ativo.titulo}${ativo.texto ? `\n${ativo.texto}` : ""}` : "Novidades na ABRUDI – Materiais de Construção";

  return (
    <>
      <Cabecalho titulo="Publicidade" sub="Anúncio ao abrir o site, campanhas por email (Resend) e partilha no WhatsApp." />

      <section className="cartao" id="form-anuncio" aria-labelledby="t-an">
        <h2 id="t-an">{editar ? `Editar anúncio: ${editar.titulo}` : "Novo anúncio no site"}</h2>
        <Formulario key={editar?.id ?? "novo"} acao={guardarAnuncio} botao={editar ? "Guardar anúncio" : "Criar anúncio"} limparAoGuardar={!editar}
          extraBotoes={editar ? <Link className="btn btn--contorno" href="/admin/publicidade">Cancelar edição</Link> : undefined}>
          <CamposAnuncio a={editar} />
        </Formulario>
      </section>

      <section className="cartao" aria-labelledby="t-an-lista">
        <h2 id="t-an-lista">Anúncios</h2>
        <p className="campo__ajuda">O site mostra o anúncio ativo mais recente (dentro das datas), uma vez por visita.</p>
        {anuncios.length === 0 ? <p className="vazio-pequeno">Nenhum anúncio.</p> : (
          <ul className="lista-cartoes">
            {anuncios.map((a) => (
              <li key={a.id} className="item-cat">
                <div className="item-cat__img">{a.imagem ? <Image src={a.imagem} alt="" width={96} height={60} /> : <span aria-hidden="true">—</span>}</div>
                <div className="item-cat__texto">
                  <strong>{a.titulo}</strong>
                  <span>{a.ativo ? "Ativo" : "Inativo"}{a.inicio ? ` · de ${dataCurta(a.inicio)}` : ""}{a.fim ? ` até ${dataCurta(a.fim)}` : ""}</span>
                </div>
                <div className="item-cat__acoes">
                  <Link className="btn btn--pequeno btn--neutro" href={`/admin/publicidade?editar=${a.id}#form-anuncio`}>Editar</Link>
                  <BotaoAcao acao={apagarAnuncio.bind(null, a.id)} confirmar={`Apagar o anúncio "${a.titulo}"?`} risco>Apagar</BotaoAcao>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="cartao" aria-labelledby="t-camp">
        <h2 id="t-camp">Enviar campanha por email</h2>
        {!emailConfigurado() && <p className="aviso aviso--erro">O envio de emails não está configurado no servidor (RESEND_API_KEY). A campanha fica registada mas não é enviada.</p>}
        <p>Destinatários: <strong>{destinatarios.length}</strong> (subscritores da newsletter e clientes que aceitaram receber publicidade). Cada email leva um link para cancelar.</p>
        <Formulario acao={enviarCampanha} botao={`Enviar a ${destinatarios.length} destinatário(s)`} botaoPendente="A enviar…" limparAoGuardar confirmar={`Enviar esta campanha a ${destinatarios.length} destinatário(s)?`}>
          <div className="campo"><label htmlFor="cp-assunto">Assunto *</label><input id="cp-assunto" name="assunto" required /></div>
          <div className="campo"><label htmlFor="cp-texto">Texto *</label><textarea id="cp-texto" name="texto" rows={5} required /></div>
          <div className="campo">
            <label htmlFor="cp-anuncio">Incluir imagem e botão de um anúncio</label>
            <select id="cp-anuncio" name="anuncio" defaultValue="">
              <option value="">Nenhum</option>
              {anuncios.map((a) => (<option key={a.id} value={a.id}>{a.titulo}</option>))}
            </select>
          </div>
        </Formulario>
      </section>

      <section className="cartao" aria-labelledby="t-wa">
        <h2 id="t-wa">Partilhar no WhatsApp</h2>
        <p>O envio automático em massa pelo WhatsApp exige a API do WhatsApp Business (Meta), que não está ligada. Pode partilhar o anúncio ativo com listas de difusão ou grupos da empresa:</p>
        <a className="btn btn--primary" href={`https://wa.me/?text=${encodeURIComponent(textoWhats)}`} target="_blank" rel="noopener noreferrer">Partilhar no WhatsApp</a>
      </section>

      <div className="grelha-painel">
        <section className="cartao" aria-labelledby="t-camp-hist">
          <h2 id="t-camp-hist">Campanhas enviadas</h2>
          {campanhas.length === 0 ? <p className="vazio-pequeno">Nenhuma campanha.</p> : (
            <ul className="lista-simples">
              {campanhas.map((c) => (<li key={c.id}><strong>{c.assunto}</strong><span>{dataHora(c.criado)}</span><span>{c.enviados}/{c.destinatarios} aceites</span></li>))}
            </ul>
          )}
        </section>
        <section className="cartao" aria-labelledby="t-subs">
          <div className="cartao__topo"><h2 id="t-subs">Subscritores da newsletter ({subscritores.length})</h2><Link className="link-mais" href="/api/exportar/newsletter">Exportar CSV</Link></div>
          {subscritores.length === 0 ? <p className="vazio-pequeno">Ainda sem subscritores.</p> : (
            <ul className="lista-simples">{subscritores.slice(0, 20).map((s) => (<li key={s.email}><span>{s.email}</span><span>{dataCurta(s.subscribed_at)}</span></li>))}</ul>
          )}
        </section>
      </div>
    </>
  );
}
