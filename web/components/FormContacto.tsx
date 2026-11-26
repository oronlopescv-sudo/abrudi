import Formulario from "./ui/Formulario";
import { enviarMensagem } from "@/app/acoes/loja";

/* Formulário de contacto / pedido de informação (guarda na base e avisa a empresa). */
export default function FormContacto({ tipo, servicos, utilizador }: { tipo: "contacto" | "servico"; servicos?: string[]; utilizador?: { nome: string; email: string; telefone: string | null } | null }) {
  return (
    <Formulario acao={enviarMensagem} botao={tipo === "servico" ? "Enviar pedido" : "Enviar mensagem"} botaoPendente="A enviar…" limparAoGuardar>
      <input type="hidden" name="tipo" value={tipo} />
      <div className="campo-escondido" aria-hidden="true">
        <label htmlFor={`${tipo}-website`}>Não preencher</label>
        <input id={`${tipo}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="grelha-campos">
        <div className="campo">
          <label htmlFor={`${tipo}-nome`}>Nome *</label>
          <input id={`${tipo}-nome`} name="nome" autoComplete="name" required defaultValue={utilizador?.nome} />
        </div>
        <div className="campo">
          <label htmlFor={`${tipo}-email`}>Email *</label>
          <input id={`${tipo}-email`} name="email" type="email" autoComplete="email" required defaultValue={utilizador?.email} />
        </div>
        <div className="campo">
          <label htmlFor={`${tipo}-telefone`}>Telefone</label>
          <input id={`${tipo}-telefone`} name="telefone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={utilizador?.telefone ?? ""} />
        </div>
        <div className="campo">
          <label htmlFor={`${tipo}-assunto`}>{tipo === "servico" ? "Serviço" : "Assunto"}</label>
          {tipo === "servico" && servicos && servicos.length > 0 ? (
            <select id={`${tipo}-assunto`} name="assunto">
              {servicos.map((s) => (
                <option key={s}>{s}</option>
              ))}
              <option>Outro pedido</option>
            </select>
          ) : (
            <input id={`${tipo}-assunto`} name="assunto" placeholder={tipo === "servico" ? "Ex.: orçamento para obra" : "Ex.: disponibilidade de produto"} />
          )}
        </div>
        <div className="campo campo--largo">
          <label htmlFor={`${tipo}-mensagem`}>Mensagem *</label>
          <textarea id={`${tipo}-mensagem`} name="mensagem" rows={5} required />
        </div>
      </div>
    </Formulario>
  );
}
