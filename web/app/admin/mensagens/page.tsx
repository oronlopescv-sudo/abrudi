import Link from "next/link";
import Cabecalho from "@/components/painel/Cabecalho";
import Formulario from "@/components/ui/Formulario";
import BotaoAcao from "@/components/ui/BotaoAcao";
import { arquivarMensagem, responder } from "@/app/acoes/admin-gestao";
import { exigirModulo } from "@/lib/sessao";
import { listarMensagens } from "@/lib/dados/mensagens";
import { dataHora } from "@/lib/formatos";
import { ESTADOS_MENSAGEM, TIPOS_MENSAGEM } from "@/lib/textos";
import { pagina, um, type SP } from "@/lib/params";

export const instant = false;

export default async function Mensagens({ searchParams }: { searchParams: SP }) {
  await exigirModulo("mensagens", "/admin/mensagens");
  const sp = await searchParams;
  const estado = ["nova", "respondida", "arquivada"].includes(um(sp.estado) ?? "") ? um(sp.estado) : undefined;
  const tipo = ["contacto", "servico", "suporte"].includes(um(sp.tipo) ?? "") ? um(sp.tipo) : undefined;
  const r = await listarMensagens({ estado, tipo, pagina: pagina(sp.pagina) });
  return (
    <>
      <Cabecalho titulo="Mensagens e pedidos" sub={`${r.total} mensagem(ns)`} />
      <nav className="segmentos segmentos--largo" aria-label="Filtrar por estado">
        <Link href="/admin/mensagens" aria-current={!estado ? "true" : undefined}>Todas</Link>
        {Object.entries(ESTADOS_MENSAGEM).map(([k, v]) => (<Link key={k} href={`/admin/mensagens?estado=${k}`} aria-current={estado === k ? "true" : undefined}>{v}</Link>))}
      </nav>
      {r.itens.length === 0 ? <p className="cartao vazio-pequeno">Sem mensagens.</p> : (
        <ul className="mensagens">
          {r.itens.map((m) => (
            <li key={m.id} className={`cartao mensagem mensagem--${m.estado}`}>
              <div className="mensagem__topo">
                <strong>{m.assunto}</strong>
                <span className="tag">{TIPOS_MENSAGEM[m.tipo]}</span>
                <span className="tag">{ESTADOS_MENSAGEM[m.estado]}</span>
              </div>
              <p className="mensagem__de">{m.nome} · <a href={`mailto:${m.email}`}>{m.email}</a>{m.telefone ? ` · ${m.telefone}` : ""} · {dataHora(m.criado)}</p>
              <p className="mensagem__texto">{m.texto}</p>
              {m.resposta && <p className="mensagem__resposta"><strong>Resposta{m.respondido_por_nome ? ` de ${m.respondido_por_nome}` : ""} ({dataHora(m.respondido_em)}):</strong> {m.resposta}</p>}
              <details className="detalhes">
                <summary>{m.resposta ? "Responder de novo" : "Responder por email"}</summary>
                <Formulario acao={responder} botao="Enviar resposta" botaoPendente="A enviar…">
                  <input type="hidden" name="id" value={m.id} />
                  <div className="campo"><label htmlFor={`resp-${m.id}`}>Resposta para {m.email}</label><textarea id={`resp-${m.id}`} name="resposta" rows={4} required /></div>
                </Formulario>
              </details>
              <BotaoAcao acao={arquivarMensagem.bind(null, m.id, m.estado !== "arquivada")}>{m.estado === "arquivada" ? "Reabrir" : "Arquivar"}</BotaoAcao>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
