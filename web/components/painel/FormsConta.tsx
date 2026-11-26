import Formulario from "../ui/Formulario";
import { alterarSenha, atualizarPerfil, enviarSuporte } from "@/app/acoes/conta";
import type { Utilizador } from "@/lib/sessao";
import { dataHora } from "@/lib/formatos";
import { ESTADOS_MENSAGEM } from "@/lib/textos";
import type { Mensagem } from "@/lib/dados/mensagens";

export function FormPerfil({ u }: { u: Utilizador }) {
  const cliente = u.papel === "cliente";
  return (
    <Formulario acao={atualizarPerfil} botao="Guardar dados">
      <div className="campo"><label htmlFor="pf-nome">Nome</label><input id="pf-nome" name="nome" defaultValue={u.nome} autoComplete="name" required /></div>
      <div className="campo"><label htmlFor="pf-email">Email</label><input id="pf-email" value={u.email} readOnly aria-describedby="pf-email-ajuda" /><small id="pf-email-ajuda" className="campo__ajuda">Para mudar o email, contacte a ABRUDI.</small></div>
      <div className="campo"><label htmlFor="pf-tel">Telefone</label><input id="pf-tel" name="telefone" type="tel" inputMode="tel" defaultValue={u.telefone ?? ""} autoComplete="tel" /></div>
      {cliente && (
        <>
          <div className="campo"><label htmlFor="pf-morada">Morada de entrega</label><textarea id="pf-morada" name="morada" rows={3} defaultValue={u.morada ?? ""} autoComplete="street-address" /></div>
          <label className="caixa"><input type="checkbox" name="marketing" defaultChecked={u.aceita_marketing} /> Receber novidades e promoções por email</label>
        </>
      )}
      {!cliente && u.cargo && <p className="campo__ajuda">Cargo: {u.cargo}. Outros dados profissionais são geridos pelos Recursos Humanos.</p>}
    </Formulario>
  );
}

export function FormSenha() {
  return (
    <Formulario acao={alterarSenha} botao="Alterar palavra-passe" limparAoGuardar>
      <div className="campo"><label htmlFor="ps-atual">Palavra-passe atual</label><input id="ps-atual" name="atual" type="password" autoComplete="current-password" required /></div>
      <div className="campo"><label htmlFor="ps-nova">Nova palavra-passe</label><input id="ps-nova" name="nova" type="password" autoComplete="new-password" minLength={8} required /></div>
      <div className="campo"><label htmlFor="ps-nova2">Repetir</label><input id="ps-nova2" name="nova2" type="password" autoComplete="new-password" required /></div>
    </Formulario>
  );
}

export function Suporte({ mensagens }: { mensagens: Mensagem[] }) {
  return (
    <>
      <section className="cartao" aria-labelledby="t-sup">
        <h2 id="t-sup">Novo pedido</h2>
        <Formulario acao={enviarSuporte} botao="Enviar pedido" botaoPendente="A enviar…" limparAoGuardar>
          <div className="campo"><label htmlFor="su-assunto">Assunto</label><input id="su-assunto" name="assunto" required /></div>
          <div className="campo"><label htmlFor="su-msg">Mensagem</label><textarea id="su-msg" name="mensagem" rows={5} required /></div>
        </Formulario>
      </section>
      <section className="cartao" aria-labelledby="t-sup-hist">
        <h2 id="t-sup-hist">Os meus pedidos</h2>
        {mensagens.length === 0 ? <p className="vazio-pequeno">Ainda não enviou pedidos.</p> : (
          <ul className="mensagens">
            {mensagens.map((m) => (
              <li key={m.id} className="mensagem">
                <div className="mensagem__topo"><strong>{m.assunto}</strong><span className="tag">{ESTADOS_MENSAGEM[m.estado]}</span></div>
                <p className="mensagem__de">{dataHora(m.criado)}</p>
                <p className="mensagem__texto">{m.texto}</p>
                {m.resposta && <p className="mensagem__resposta"><strong>Resposta da ABRUDI:</strong> {m.resposta}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
