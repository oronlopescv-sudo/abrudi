import Cabecalho from "@/components/painel/Cabecalho";
import ListaDocumentos from "@/components/painel/ListaDocumentos";
import { exigirColaborador } from "@/lib/sessao";
import { documentosVisiveis } from "@/lib/dados/rh";

export const instant = false;

export default async function Documentos() {
  const u = await exigirColaborador("/funcionario/documentos");
  const docs = await documentosVisiveis(u.id, true);
  return (
    <>
      <Cabecalho titulo="Os meus documentos" sub="Contratos, regulamentos e documentos profissionais." />
      <section className="cartao"><ListaDocumentos docs={docs} uid={u.id} /></section>
    </>
  );
}
