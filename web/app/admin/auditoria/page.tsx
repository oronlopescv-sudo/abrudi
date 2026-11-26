import Link from "next/link";
import Cabecalho from "@/components/painel/Cabecalho";
import { exigirModulo } from "@/lib/sessao";
import { ACOES, listarAuditoria, listarEmails } from "@/lib/dados/auditoria";
import { dataHora } from "@/lib/formatos";
import { ESTADOS_EMAIL } from "@/lib/textos";
import { pagina, um, type SP } from "@/lib/params";

export const instant = false;

export default async function Auditoria({ searchParams }: { searchParams: SP }) {
  await exigirModulo("auditoria", "/admin/auditoria");
  const sp = await searchParams;
  const vista = um(sp.vista) === "emails" ? "emails" : "acoes";
  const pag = pagina(sp.pagina);
  const acao = um(sp.acao)?.replace(/[^a-z.]/g, "");
  const [linhas, emails] = await Promise.all([
    vista === "acoes" ? listarAuditoria({ acao, pagina: pag }) : Promise.resolve([]),
    vista === "emails" ? listarEmails(pag) : Promise.resolve([]),
  ]);
  const total = vista === "acoes" ? linhas[0]?.total ?? 0 : emails[0]?.total ?? 0;
  return (
    <>
      <Cabecalho titulo="Registo de auditoria" sub="Quem fez o quê e quando; histórico técnico dos emails." />
      <nav className="segmentos segmentos--largo" aria-label="Vista">
        <Link href="/admin/auditoria" aria-current={vista === "acoes" ? "true" : undefined}>Ações</Link>
        <Link href="/admin/auditoria?vista=emails" aria-current={vista === "emails" ? "true" : undefined}>Emails</Link>
      </nav>
      <div className="tabela-rolar cartao">
        {vista === "acoes" ? (
          <table className="tabela tabela--cartoes">
            <thead><tr><th scope="col">Data</th><th scope="col">Utilizador</th><th scope="col">Ação</th><th scope="col">Registo</th><th scope="col">IP</th></tr></thead>
            <tbody>
              {linhas.map((l) => (
                <tr key={l.id}>
                  <td data-rotulo="Data">{dataHora(l.criado)}</td>
                  <td data-rotulo="Utilizador">{l.nome ?? "—"}</td>
                  <td data-rotulo="Ação">{ACOES[l.acao] ?? l.acao}</td>
                  <td data-rotulo="Registo">{l.entidade ? `${l.entidade} ${l.entidade_id ?? ""}` : "—"}</td>
                  <td data-rotulo="IP">{l.ip ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="tabela tabela--cartoes">
            <thead><tr><th scope="col">Data</th><th scope="col">Para</th><th scope="col">Assunto</th><th scope="col">Tipo</th><th scope="col">Estado</th></tr></thead>
            <tbody>
              {emails.map((e) => (
                <tr key={e.id}>
                  <td data-rotulo="Data">{dataHora(e.criado)}</td>
                  <td data-rotulo="Para">{e.para}</td>
                  <td data-rotulo="Assunto">{e.assunto}</td>
                  <td data-rotulo="Tipo">{e.tipo}</td>
                  <td data-rotulo="Estado">{ESTADOS_EMAIL[e.estado] ?? e.estado}{e.erro ? <small> — {e.erro}</small> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {total === 0 && <p className="vazio-pequeno">Sem registos.</p>}
      </div>
      {total > 50 && (
        <nav className="paginacao" aria-label="Páginas">
          {pag > 1 && <Link href={`/admin/auditoria?vista=${vista}&pagina=${pag - 1}`}>‹ Anterior</Link>}
          <span>Página {pag} de {Math.ceil(total / 50)}</span>
          {pag * 50 < total && <Link href={`/admin/auditoria?vista=${vista}&pagina=${pag + 1}`}>Seguinte ›</Link>}
        </nav>
      )}
    </>
  );
}
