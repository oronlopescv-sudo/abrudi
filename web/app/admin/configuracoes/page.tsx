import Cabecalho from "@/components/painel/Cabecalho";
import Formulario from "@/components/ui/Formulario";
import { guardarConfiguracoes } from "@/app/acoes/admin-gestao";
import { exigirModulo } from "@/lib/sessao";
import { valoresBrutos } from "@/lib/dados/definicoes";
import { emailConfigurado } from "@/lib/mail";

export const instant = false;

function Texto({ v, nome, rotulo, ajuda, tipo = "text" }: { v: Record<string, string>; nome: string; rotulo: string; ajuda?: string; tipo?: string }) {
  return (
    <div className="campo">
      <label htmlFor={`cfg-${nome}`}>{rotulo}</label>
      <input id={`cfg-${nome}`} name={nome} type={tipo} defaultValue={v[nome]} />
      {ajuda && <small className="campo__ajuda">{ajuda}</small>}
    </div>
  );
}

function Area({ v, nome, rotulo, ajuda }: { v: Record<string, string>; nome: string; rotulo: string; ajuda?: string }) {
  return (
    <div className="campo campo--largo">
      <label htmlFor={`cfg-${nome}`}>{rotulo}</label>
      <textarea id={`cfg-${nome}`} name={nome} rows={4} defaultValue={v[nome]} />
      {ajuda && <small className="campo__ajuda">{ajuda}</small>}
    </div>
  );
}

export default async function Configuracoes() {
  await exigirModulo("configuracoes", "/admin/configuracoes");
  const v = await valoresBrutos();
  return (
    <>
      <Cabecalho titulo="Configurações" sub="Dados da empresa, encomendas e conteúdos públicos do site." />
      <p className={emailConfigurado() ? "aviso aviso--ok" : "aviso aviso--erro"}>
        Envio de emails (Resend): {emailConfigurado() ? "configurado no servidor." : "por configurar — defina RESEND_API_KEY e RESEND_FROM_EMAIL no servidor."}
      </p>
      <section className="cartao" aria-labelledby="t-emp">
        <h2 id="t-emp">Empresa e contactos</h2>
        <Formulario acao={guardarConfiguracoes} botao="Guardar contactos">
          <div className="grelha-campos">
            <Texto v={v} nome="empresa_nome" rotulo="Nome da empresa" />
            <Texto v={v} nome="telefone" rotulo="Telefone" tipo="tel" />
            <Texto v={v} nome="whatsapp" rotulo="WhatsApp" ajuda="Número com WhatsApp (ex.: 991 23 45). Vazio = sem botão WhatsApp." tipo="tel" />
            <Texto v={v} nome="email" rotulo="Email público" tipo="email" />
            <Texto v={v} nome="morada" rotulo="Morada" />
            <Texto v={v} nome="horario" rotulo="Horário de atendimento" ajuda="Ex.: Seg–Sex 8h–18h, Sáb 8h–13h" />
            <Texto v={v} nome="facebook" rotulo="Facebook (link)" tipo="url" />
            <Texto v={v} nome="instagram" rotulo="Instagram (link)" tipo="url" />
            <Texto v={v} nome="email_notificacoes" rotulo="Email que recebe avisos de encomendas e mensagens" tipo="email" />
          </div>
        </Formulario>
      </section>
      <section className="cartao" aria-labelledby="t-enc">
        <h2 id="t-enc">Encomendas e pagamentos</h2>
        <Formulario acao={guardarConfiguracoes} botao="Guardar encomendas">
          <input type="hidden" name="grupo_encomendas" value="1" />
          <div className="grelha-campos">
            <label className="caixa"><input type="checkbox" name="recolha_ativa" defaultChecked={v.recolha_ativa === "1"} /> Recolha na loja disponível</label>
            <label className="caixa"><input type="checkbox" name="entrega_ativa" defaultChecked={v.entrega_ativa === "1"} /> Entrega na morada disponível</label>
            <Texto v={v} nome="entrega_custo_cve" rotulo="Custo fixo de entrega (CVE)" ajuda="Vazio = a combinar com o cliente." />
            <Area v={v} nome="pagamento_info" rotulo="Métodos de pagamento aceites" ajuda="Ex.: Pagamento na loja ou por transferência bancária. Não há pagamento online." />
          </div>
        </Formulario>
      </section>
      <section className="cartao" aria-labelledby="t-cont">
        <h2 id="t-cont">Conteúdos do site</h2>
        <p className="campo__ajuda">Use apenas informação confirmada pela empresa. Listas: uma linha por item, no formato <code>Título | texto</code>.</p>
        <Formulario acao={guardarConfiguracoes} botao="Guardar conteúdos">
          <div className="grelha-campos">
            <Area v={v} nome="sobre_texto" rotulo="Texto “Sobre a ABRUDI” (página inicial)" />
            <Area v={v} nome="empresa_texto" rotulo="Página Empresa: história, missão e valores" ajuda="Um parágrafo por linha." />
            <Area v={v} nome="vantagens" rotulo="Vantagens (faixa da página inicial e caixa do banner)" ajuda="Ex.: Entrega rápida | Em Mindelo e arredores" />
            <Area v={v} nome="sobre_destaques" rotulo="Pontos fortes (painel “Sobre”)" ajuda="Ex.: +10 anos de experiência" />
            <Area v={v} nome="servicos" rotulo="Serviços prestados (página Serviços)" ajuda="Ex.: Entrega ao domicílio | Transporte de materiais para a obra" />
          </div>
        </Formulario>
      </section>
    </>
  );
}
