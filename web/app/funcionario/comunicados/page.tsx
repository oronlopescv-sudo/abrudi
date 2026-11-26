import Cabecalho from "@/components/painel/Cabecalho";
import { exigirColaborador } from "@/lib/sessao";
import { listarComunicados } from "@/lib/dados/rh";
import { dataHora } from "@/lib/formatos";

export const instant = false;

export default async function Comunicados() {
  await exigirColaborador("/funcionario/comunicados");
  const lista = await listarComunicados(100);
  return (
    <>
      <Cabecalho titulo="Comunicados internos" />
      {lista.length === 0 ? <p className="cartao vazio-pequeno">Sem comunicados.</p> : (
        <ul className="mensagens">
          {lista.map((c) => (
            <li key={c.id} className="cartao mensagem">
              <div className="mensagem__topo"><strong>{c.titulo}</strong></div>
              <p className="mensagem__de">{dataHora(c.criado)}{c.autor ? ` · ${c.autor}` : ""}</p>
              <p className="mensagem__texto">{c.texto}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
