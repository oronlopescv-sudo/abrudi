import Cabecalho from "@/components/painel/Cabecalho";
import { Suporte } from "@/components/painel/FormsConta";
import { exigirCliente } from "@/lib/sessao";
import { mensagensDoUtilizador } from "@/lib/dados/mensagens";

export const instant = false;

export default async function PaginaSuporte() {
  const u = await exigirCliente("/conta/suporte");
  return (
    <>
      <Cabecalho titulo="Suporte e mensagens" sub="Pedidos à ABRUDI e as respetivas respostas." />
      <Suporte mensagens={await mensagensDoUtilizador(u.id)} />
    </>
  );
}
