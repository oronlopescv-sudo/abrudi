import { Icon } from "../Icons";
import { linkTemporario } from "@/lib/ficheiros";
import { dataCurta } from "@/lib/formatos";
import type { Documento } from "@/lib/dados/rh";

export default function ListaDocumentos({ docs, uid }: { docs: Documento[]; uid: number }) {
  if (docs.length === 0) return <p className="vazio-pequeno">Ainda não há documentos disponíveis.</p>;
  return (
    <ul className="lista-simples">
      {docs.map((d) => (
        <li key={d.id}>
          <Icon name="file" />
          <strong>{d.titulo}</strong>
          <span>{d.categoria ?? ""}</span>
          <span>{dataCurta(d.criado)}</span>
          <a className="btn btn--pequeno btn--neutro" href={linkTemporario(d.ficheiro_id, uid)} target="_blank" rel="noopener noreferrer"><Icon name="download" /> Abrir</a>
        </li>
      ))}
    </ul>
  );
}
