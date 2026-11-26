import Cabecalho from "@/components/painel/Cabecalho";
import { FormPerfil, FormSenha } from "@/components/painel/FormsConta";
import { exigirCliente } from "@/lib/sessao";

export const instant = false;

export default async function Perfil() {
  const u = await exigirCliente("/conta/perfil");
  return (
    <>
      <Cabecalho titulo="Perfil" sub="Os seus dados pessoais e morada." />
      <div className="grelha-painel">
        <section className="cartao" aria-labelledby="t-pf"><h2 id="t-pf">Dados pessoais</h2><FormPerfil u={u} /></section>
        <section className="cartao" aria-labelledby="t-ps"><h2 id="t-ps">Palavra-passe</h2><FormSenha /></section>
      </div>
    </>
  );
}
