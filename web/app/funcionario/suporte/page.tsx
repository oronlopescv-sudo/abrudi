import Cabecalho from "@/components/painel/Cabecalho";
import { Suporte } from "@/components/painel/FormsConta";
import { exigirColaborador } from "@/lib/sessao";
import { mensagensDoUtilizador } from "@/lib/dados/mensagens";

export const instant = false;

export default async function PaginaSuporte() {
  const u = await exigirColaborador("/funcionario/suporte");
  return (
    <>
      <Cabecalho titulo="Suporte" sub="Contacte os serviços administrativos." />
      <Suporte mensagens={await mensagensDoUtilizador(u.id)} />
    </>
  );
}
