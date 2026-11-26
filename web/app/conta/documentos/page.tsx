import Cabecalho from "@/components/painel/Cabecalho";
import ListaDocumentos from "@/components/painel/ListaDocumentos";
import { exigirCliente } from "@/lib/sessao";
import { documentosVisiveis } from "@/lib/dados/rh";

export const instant = false;

export default async function Documentos() {
  const u = await exigirCliente("/conta/documentos");
  const docs = await documentosVisiveis(u.id, false);
  return (
    <>
      <Cabecalho titulo="Os meus documentos" sub="Faturas, orçamentos e outros documentos que a ABRUDI disponibilizou." />
      <section className="cartao"><ListaDocumentos docs={docs} uid={u.id} /></section>
    </>
  );
}
