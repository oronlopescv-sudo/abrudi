import Cabecalho from "@/components/painel/Cabecalho";
import { FormPerfil, FormSenha } from "@/components/painel/FormsConta";
import { exigirColaborador } from "@/lib/sessao";

export const instant = false;

export default async function Perfil() {
  const u = await exigirColaborador("/funcionario/perfil");
  return (
    <>
      <Cabecalho titulo="Perfil" />
      <div className="grelha-painel">
        <section className="cartao" aria-labelledby="t-pf"><h2 id="t-pf">Dados pessoais</h2><FormPerfil u={u} /></section>
        <section className="cartao" aria-labelledby="t-ps"><h2 id="t-ps">Palavra-passe</h2><FormSenha /></section>
      </div>
    </>
  );
}
