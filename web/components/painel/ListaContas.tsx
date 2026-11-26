import Link from "next/link";
import { Icon } from "../Icons";
import { dataCurta } from "@/lib/formatos";
import { PAPEIS } from "@/lib/textos";
import type { Conta } from "@/lib/dados/utilizadores";

export default function ListaContas({ contas, clientes }: { contas: (Conta & { encomendas: number })[]; clientes: boolean }) {
  if (contas.length === 0) return <p className="cartao vazio-pequeno">Nenhuma conta encontrada.</p>;
  return (
    <div className="tabela-rolar cartao">
      <table className="tabela tabela--cartoes">
        <thead>
          <tr>
            <th scope="col">Nome</th><th scope="col">Email</th><th scope="col">Telefone</th>
            <th scope="col">{clientes ? "Encomendas" : "Perfil"}</th><th scope="col">Estado</th><th scope="col">Último acesso</th>
            <th scope="col"><span className="sr-only">Ações</span></th>
          </tr>
        </thead>
        <tbody>
          {contas.map((c) => (
            <tr key={c.id}>
              <td data-rotulo="Nome"><strong>{c.nome}</strong>{c.cargo ? <><br /><small>{c.cargo}</small></> : null}</td>
              <td data-rotulo="Email">{c.email}</td>
              <td data-rotulo="Telefone">{c.telefone ?? "—"}</td>
              <td data-rotulo={clientes ? "Encomendas" : "Perfil"}>{clientes ? c.encomendas : PAPEIS[c.papel]}</td>
              <td data-rotulo="Estado">{c.ativo ? "Ativa" : "Desativada"}</td>
              <td data-rotulo="Último acesso">{dataCurta(c.ultimo_acesso)}</td>
              <td><Link className="btn btn--pequeno btn--neutro" href={`/admin/contas/${c.id}`}><Icon name="edit" /> Gerir</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
